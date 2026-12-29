// Run against the production frontend and an isolated API with fictional data.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const url = new URL(process.argv[2] || 'http://127.0.0.1:3066')
assert(['127.0.0.1', 'localhost'].includes(url.hostname))

async function profile(browser, width) {
  const mobile = width < 800
  const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: mobile, reducedMotion: 'reduce' })
  const errors = []
  const calls = {}
  let bytes, nodes
  page.on('pageerror', e => errors.push(e.name))
  page.on('response', r => {
    const path = new URL(r.url()).pathname
    if (r.status() >= 400) errors.push(r.status() + ' ' + path)
    if (path.startsWith('/api/') && !r.headers()['cache-control']?.includes('no-store')) errors.push('cacheable: ' + path)
  })
  page.on('request', request => {
    const path = new URL(request.url()).pathname
    if (path.startsWith('/api/') || path === '/health') calls[path] = (calls[path] || 0) + 1
  })
  await page.goto(url.href)
  const button = name => page.getByRole('button', { name, exact: true })
  const nextTab = async name => {
    if (mobile) await button('Open navigation').click()
    const stats = await page.getByRole('navigation').getByRole('button', { name, exact: true }).evaluate(el =>
      new Promise(resolve => {
        const start = performance.now()
        el.click()
        requestAnimationFrame(() => requestAnimationFrame(() => resolve({
          ms: Math.round(performance.now() - start), scroll: scrollY,
          focused: document.activeElement.id, overflow: document.documentElement.scrollWidth > innerWidth
        })))
      }))
    assert.equal(stats.focused, 'workspace-main')
    assert(!stats.overflow)
    return stats
  }
  await button('Explore a sample').click()
  const source = page.getByLabel('Resume text', { exact: true })
  const fixture = await source.inputValue() + '\nSkills: Python SQL Java Azure AWS GCP Kotlin React Angular Docker Kubernetes Redis MongoDB PostgreSQL Flask Django TensorFlow PyTorch C++ Git Power BI Tableau HTML CSS JavaScript TypeScript Linux\n' +
    'Additional experience documenting internal project workflows for fictional teams. '.repeat(400)
  await source.fill(fixture)
  await source.press('End')
  const typing = await source.evaluate(async el => {
    const times = []
    for (const char of 'Report demo.') {
      const start = performance.now()
      document.execCommand('insertText', false, char)
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      times.push(Math.round(performance.now() - start))
    }
    return times
  })
  assert((await source.inputValue()).endsWith('Report demo.'))
  const first = page.waitForResponse(r => r.url().endsWith('/api/analyze'))
  await button('Analyze Resume').click()
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  for (const box of await dialog.getByRole('checkbox').all()) await box.check()
  await button('Continue to analysis').click()
  const result = await first
  assert.equal(result.status(), 200)
  bytes = (await result.body()).length
  nodes = (await result.json()).detailed_results.graph_analysis.resume_graph.nodes.length
  assert(nodes > 12)
  await page.getByRole('heading', { name: 'Experience evidence' }).waitFor()
  await nextTab('Graphs')
  await nextTab('Resume')
  const draft = page.getByLabel('Your proposed wording')
  await draft.fill('Fictional unsaved draft')
  await page.evaluate(() => window.scrollTo(0, 650))
  const times = []
  for (let i = 0; i < 5; i++) {
    for (const name of ['Analyze', 'Results', 'Graphs', 'Resume']) {
      const stats = await nextTab(name)
      times.push(stats.ms)
      if (name === 'Resume') assert.equal(stats.scroll, 650)
    }
  }
  assert.equal(await draft.inputValue(), 'Fictional unsaved draft')
  console.log(JSON.stringify({ width, bytes, nodes, times, typing, calls, errors }))
  assert.deepEqual(errors, [])
  assert.equal(calls['/health'], 1)
  assert.equal(calls['/api/analyze'], 1)
  await nextTab('Analyze')
  await button('Analyze Resume').click()
  await page.getByRole('heading', { name: 'Experience evidence' }).waitFor()
  assert.equal(calls['/api/analyze'], 1)
  await nextTab('Resume')
  assert.equal(await draft.inputValue(), 'Fictional unsaved draft')
  await nextTab('Analyze')
  await source.fill(fixture + ' Different experience.')
  await button('Analyze Resume').click()
  await page.getByRole('heading', { name: 'Experience evidence' }).waitFor()
  assert.equal(calls['/api/analyze'], 2)
  await page.reload()
  assert.equal(await source.inputValue(), '')
  assert.deepEqual(errors, [])
  await page.close()
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    for (const width of [1440, 390]) await profile(browser, width)
  } finally { await browser.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
