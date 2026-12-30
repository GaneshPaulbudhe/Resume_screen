// Keep the demo request pending so the progress state can be inspected without model calls.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')

async function check(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 850 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(10000)
  const button = name => page.getByRole('button', { name, exact: true })
  let release
  const pending = new Promise(resolve => { release = resolve })
  await page.route('**/api/workspace/ai-demo', async route => {
    await pending
    await route.abort().catch(() => {})
  })
  try {
    await page.goto('http://127.0.0.1:3010')
    await button('Explore a sample').click()
    await button('Analyze Resume').click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    for (const box of await dialog.getByRole('checkbox').all()) await box.check()
    await button('Continue to analysis').click()
    await button('Continue with AI').click()
    const stop = button('Stop waiting')
    await stop.waitFor()
    assert(await stop.evaluate(el => parseFloat(getComputedStyle(el).borderRadius) >= el.offsetHeight / 2))
    await button('Review suggested edits').click()
    const draft = page.locator('#typed-proposal')
    await draft.waitFor()
    const edit = page.locator('#review-proposals').locator('..').locator('ins').first()
    await edit.waitFor()
    assert((await edit.boundingBox()).y < (await draft.boundingBox()).y)
    assert(await page.locator('#check-edit').isDisabled())
    await draft.fill('- Supported SQL reporting for 4 internal teams.')
    await page.locator('#claim-editor ins').first().waitFor()
    assert(await page.locator('#check-edit').isEnabled())
    await stop.click()
    assert.equal(await draft.inputValue(), '- Supported SQL reporting for 4 internal teams.')
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    console.log('Passed', width)
  } finally {
    release()
    await page.close()
  }
}
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    for (const width of [1360, 390]) await check(browser, width)
  } finally { await browser.close() }
})().catch(error => { console.error(error.message); process.exitCode = 1 })
