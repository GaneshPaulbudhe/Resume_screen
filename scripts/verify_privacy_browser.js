// Pass this function a Playwright Page (or use the browser tool's filename argument).
// Uses fictional fixtures and intercepted AI failures; live inference is checked separately.
async (page, hostedUrl = 'http://localhost:3010', privateUrl = 'http://localhost:3000') => {
  const check = (condition, message) => { if (!condition) throw new Error(message) }
  const output = []
  const cases = [
    { url: hostedUrl, width: 1440 },
    { url: hostedUrl, width: 320 },
    { url: privateUrl, width: 390 },
  ]
  for (const item of cases) {
    const tab = await page.context().newPage()
    try {
      await tab.setViewportSize({ width: item.width, height: 850 })
      await tab.emulateMedia({ reducedMotion: 'reduce' })
      const posts = []
      const hosted = item.url === hostedUrl
      // Exercise the AI confirmation path even when the test stack has no model.
      await tab.route('**/health', async route => {
        const response = await route.fetch()
        const health = await response.json()
        await route.fulfill({ response, json: { ...health, local_ai: { ...health.local_ai, available: true } } })
      })
      tab.on('request', request => { if (request.method() === 'POST') posts.push(new URL(request.url()).pathname) })
      for (const path of ['/api/workspace/review', '/api/rewrite-proposals']) {
        await tab.route('**' + path, route => route.fulfill({ status: 503, json: { detail: 'Fictional unavailable-provider check' } }))
      }
      await tab.goto(item.url)
      await tab.getByRole('button', { name: 'Explore a sample', exact: true }).click()
      const analyze = tab.getByRole('button', { name: 'Analyze Resume', exact: true })
      await analyze.click()
      const dialog = tab.getByRole('dialog')
      await dialog.waitFor()
      check(posts.length === 0, 'Data sent before approval')
      check(await tab.evaluate(() => document.activeElement?.textContent === 'Cancel'), 'Initial focus must be Cancel')
      for (let i = 0; i < 6; i++) {
        await tab.keyboard.press('Tab')
        check(await tab.evaluate(() => !!document.activeElement?.closest('dialog')), 'Focus escaped modal')
      }
      check(!await tab.evaluate(() => document.documentElement.scrollWidth > innerWidth), 'Modal overflows viewport')
      const box = await dialog.boundingBox()
      const usableWidth = await tab.evaluate(() => document.documentElement.clientWidth)
      check(Math.abs(box.x + box.width / 2 - usableWidth / 2) < 2, 'Dialog is not centered')
      await tab.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      check(posts.length === 0, 'Escape sent a request')
      check(await analyze.evaluate(element => document.activeElement === element), 'Focus not restored to Analyze')
      await analyze.click()
      const proceed = dialog.getByRole('button', { name: 'Continue to analysis', exact: true })
      if (hosted) {
        const checks = dialog.getByRole('checkbox')
        check(await checks.count() === 2, 'Missing hosted declarations')
        for (let index = 0; index < 2; index++) {
          check(!await checks.nth(index).isChecked(), 'Preselected declaration')
          check(await proceed.isDisabled(), 'Can continue without both declarations')
          await checks.nth(index).check()
        }
        check(posts.length === 0, 'Checking declarations dispatched data')
      }
      await proceed.click()
      await tab.getByText("Résumé feedback", {exact:true}).click()
      const review = tab.getByRole('button', { name: 'Request detailed AI review', exact: true })
      await review.waitFor({ timeout: 20000 })
      check(posts.filter(path => path === '/api/analyze').length === 1, 'Baseline not dispatched exactly once')
      if (hosted) check(posts[0] === '/api/consent', 'Analysis sent before permission')
      await review.click()
      await tab.getByRole('button', { name: 'Cancel', exact: true }).click()
      check(!posts.includes('/api/workspace/review'), 'Review sent after Cancel')
      await review.click()
      const reviewed = tab.waitForResponse(response => response.url().endsWith('/api/workspace/review'))
      await tab.getByRole('button', { name: 'Confirm AI review', exact: true }).click()
      if (hosted) check((await reviewed).request().headers()['x-careerlens-action'] === 'review', 'Missing review confirmation')
      else await reviewed
      if (item.width < 768) {
        await tab.getByRole('button', { name: 'Open navigation', exact: true }).click()
      }
      await tab.getByRole('button', { name: 'Resume', exact: true }).click()
      const rewrite = tab.getByRole('button', { name: 'Generate AI suggestions', exact: true })
      await rewrite.click()
      await tab.keyboard.press('Escape')
      check(!posts.includes('/api/rewrite-proposals'), 'Rewrite sent after Escape')
      await rewrite.click()
      const rewritten = tab.waitForResponse(response => response.url().endsWith('/api/rewrite-proposals'))
      await tab.getByRole('button', { name: 'Confirm AI suggestions', exact: true }).click()
      if (hosted) check((await rewritten).request().headers()['x-careerlens-action'] === 'rewrite', 'Missing rewrite confirmation')
      else await rewritten
      const wording = tab.getByRole('textbox', { name: 'Your proposed wording', exact: true })
      await wording.fill('- Led SQL reporting for 40 internal teams.')
      await tab.getByRole('button', { name: 'Check this edit', exact: true }).click()
      await tab.getByRole('heading', { name: 'Source facts changed', exact: true }).waitFor()
      await wording.fill('- Supported SQL reporting for 4 internal teams.')
      await tab.getByRole('button', { name: 'Check this edit', exact: true }).click()
      await tab.getByRole('button', { name: 'Accept typed edit & reanalyze', exact: true }).click()
      await tab.getByText('Selected changes applied and reanalyzed.', { exact: false }).waitFor()
      if (hosted && item.width === 320) {
        const exportsBefore = posts.filter(path => path === '/api/export-reviewed').length
        await tab.clock.setFixedTime(new Date(await tab.evaluate(() => Date.now()) + 31 * 60 * 1000))
        await tab.getByRole('button', { name: 'Download as PDF', exact: true }).click()
        await tab.getByRole('button', { name: 'Renew permission', exact: true }).click()
        check(posts.filter(path => path === '/api/export-reviewed').length === exportsBefore, 'Sent an expired export')
        for (let index = 0; index < 2; index++) await dialog.getByRole('checkbox').nth(index).check()
        const renewed = tab.waitForResponse(response => response.url().endsWith('/api/consent') && response.request().method() === 'POST')
        await dialog.getByRole('button', { name: 'Renew for 30 minutes' }).click()
        const status = (await renewed).status()
        check(status === 200, 'Renewal request failed with HTTP ' + status)
        await dialog.waitFor({state: 'hidden', timeout: 10000})
        check(posts.filter(path => path === '/api/consent').length === 2, 'Permission was not renewed')
      }
      const downloaded = tab.waitForEvent('download')
      await tab.getByRole('button', { name: 'Download as PDF', exact: true }).click()
      check((await downloaded).suggestedFilename().endsWith('.pdf'), 'Missing reviewed PDF')
      check(posts.filter(path => path === '/api/workspace/review').length === 1, 'Duplicate review dispatch')
      check(posts.filter(path => path === '/api/rewrite-proposals').length === 1, 'Duplicate rewrite dispatch')
      check(await tab.evaluate(() => !localStorage.length && !sessionStorage.length && !document.cookie), 'Unexpected browser persistence')
      if (hosted) {
        if (item.width < 768) await tab.getByRole('button', { name: 'Open navigation', exact: true }).click()
        const withdrawn = tab.waitForResponse(response => response.url().endsWith('/api/consent') && response.request().method() === 'DELETE')
        await tab.getByRole('button', { name: 'Clear session', exact: true }).click()
        check((await withdrawn).status() === 204, 'Permission withdrawal failed')
      }
      output.push({ ...item, passed: true, hostedConsent: hosted, checks: 'confirmation, cancellation, keyboard, responsive, simulated AI availability and failure, blocked and accepted edits, PDF, no browser storage' })
    } finally { await tab.close() }
  }
  return output
}
