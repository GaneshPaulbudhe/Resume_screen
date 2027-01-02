// node scripts/browser-hybrid.cjs [preview|qwen|gemini|fallback|baseline] [main|guest]
// Default checks both workspaces and never permits AI calls. Run provider cases
// individually on a prepared local stack. Stop the adapter for fallback and
// both providers for baseline. This script never changes service configuration.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')

const [, , mode = 'preview', workspace] = process.argv
assert(['preview', 'qwen', 'gemini', 'fallback', 'baseline'].includes(mode))
assert([undefined, 'main', 'guest'].includes(workspace))
const masked = !['preview', 'qwen'].includes(mode)
if (masked) assert(workspace, 'Choose one workspace for each provider test to respect shared quotas')
const base = process.env.CAREERLENS_TEST_PORT === '3018' ? 'http://127.0.0.1:3018' : 'http://127.0.0.1:3010'
const endpoints = ['/api/workspace/review', '/api/rewrite-proposals']
const aiRoute = /\/api\/(workspace\/(review|ai-demo)|rewrite-proposals)$/

async function check(browser, guest) {
  const skill = guest ? 'Python' : 'SQL'
  const name = guest ? 'Robin Sample' : 'Maya Rao'
  const company = guest ? 'Fictional Orchard' : 'Example Transit'
  const bullet = `- Helped with ${skill} reporting for 4 internal teams at ${company}.`
  const resume = [name, 'Data Analyst', 'Email: candidate@example.org', 'Experience', bullet,
    '- Checked weekly data with Nora Example for duplicate records.', 'Skills', skill + ', Excel'].join('\n')
  const jobDescription = ['Reporting Analyst at Example Systems', 'Recruiter: Taylor Sample',
    'Contact: hiring@example.org', 'Required qualifications', `- Use ${skill} to build recurring reports.`,
    '- Use Excel for data checks.'].join('\n')
  const page = await browser.newPage({ viewport: { width: guest ? 390 : 1360, height: 840 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(16000)
  const button = name => page.getByRole('button', { name, exact: true })
  const dialog = page.getByRole('dialog')
  const calls = [], responses = [], errors = []
  let approved = false
  page.on('pageerror', error => errors.push(error.name))
  await page.route(aiRoute, route => {
    const request = route.request()
    const url = new URL(request.url())
    const token = request.postDataJSON().maskedGeminiConsent
    const valid = approved && url.origin === base && url.pathname === endpoints[calls.length]
      && Boolean(token) === masked && (!calls.length || calls[0] === token)
    calls.push(token)
    if (!valid) errors.push('Unexpected provider request or consent')
    return valid ? route.continue() : route.abort()
  })
  page.on('response', response => {
    if (aiRoute.test(response.url())) responses.push(response)
  })
  await page.goto(base + (guest ? '/guest' : '/'))
  await button(guest ? 'Try the SQL example' : 'Explore a sample').click()
  await page.locator(guest ? '#resume' : 'textarea[aria-label="Resume text"]').fill(resume)
  await page.locator(guest ? '#job' : 'textarea[aria-label="Job description"]').fill(jobDescription)
  await button(guest ? 'Analyze and review evidence' : 'Analyze Resume').click()
  await dialog.waitFor()
  for (const box of await dialog.getByRole('checkbox').all()) await box.check()
  await button('Continue to analysis').click()
  const send = button('Send masked text to Gemini')
  await send.waitFor()
  assert(await send.isDisabled())
  const preview = await dialog.getByRole('region', { name: 'Masked documents' }).innerText()
  for (const value of [name, company, 'Nora Example', 'Taylor Sample', 'Example Systems', 'example.org']) {
    assert(!preview.includes(value), 'Fictional identifier survived masking')
  }
  for (const value of ['[NAME_', '[JOBNAME_', '[EMPLOYER_', '[JOBEMPLOYER_', skill]) {
    assert(preview.includes(value), 'Missing expected preview content')
  }
  assert.equal(calls.length, 0)
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
  if (mode === 'preview') {
    await button('Use evidence only').click()
    await dialog.waitFor({ state: 'hidden' })
    assert.equal(calls.length, 0)
  } else {
    if (masked) await dialog.getByRole('checkbox').check()
    approved = true
    await (masked ? send : button('Use Qwen only')).click()
    await page.getByRole('status').filter({ hasText: 'Wording ·' }).first().waitFor({ timeout: 1280000 })
    assert.equal(calls.length, 2)
    assert.equal(responses.length, 2)
    const results = await Promise.all(responses.map(response => response.json()))
    results.forEach((data, i) => console.log(endpoints[i], responses[i].status(),
      data.provider || data.model, data.fallback_reason || 'direct'))
    for (const [i, data] of results.entries()) {
      assert.equal(responses[i].status(), 200)
      assert(!/\[[A-Z]+_\d+\]/.test(JSON.stringify(data)), 'Unrestored placeholder')
      if (mode === 'qwen') {
        assert.equal(data.model, 'qwen3:1.7b')
        assert(!data.fallback_reason)
      } else if (mode === 'fallback') {
        assert.equal(data.provider, 'qwen')
        assert.equal(data.model, 'qwen3:1.7b')
        assert(data.fallback_reason)
      } else assert.equal(data.provider, mode)
    }
    if (mode !== 'baseline') {
      const [review, rewrite] = results
      assert.equal(review.reviewers.length, 3)
      const edit = rewrite.proposals.find(p => p.id.startsWith('local-') && p.original === bullet)
      assert(edit && edit.proposed.includes(company) && edit.proposed.includes('4 internal teams'),
        'Expected one generated, restored rewrite on the seeded bullet')
      assert(rewrite.proposalToken)
      const receipt = responses[1].request().headers()['x-careerlens-consent']
      const accepted = await page.request.post(base + '/api/optimize-preview', {
        headers: { 'X-CareerLens-Consent': receipt },
        data: { resume, jobDescription, acceptedEdits: [edit.id], proposalToken: rewrite.proposalToken }
      })
      assert.equal(accepted.status(), 200)
      assert((await accepted.json()).optimizedResume.split('\n').includes(edit.proposed))
    }
  }
  assert.deepEqual(errors, [])
  await page.close()
  console.log('Passed', guest ? 'guest mobile' : 'main desktop', mode)
}

async function run() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    if (workspace !== 'guest') await check(browser, false)
    if (workspace !== 'main') await check(browser, true)
  } finally {
    await browser.close()
  }
}
run().catch(error => { console.error(error.message.slice(0, 300)); process.exitCode = 1 })
