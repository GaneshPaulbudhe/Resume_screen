// Pass this function a Playwright Page (or use the browser tool's filename argument).
// Uses fictional fixtures and intercepted AI failures; live inference is checked separately.
async page => {
  const check = (condition, message) => { if (!condition) throw new Error(message) }
  const output = []
  const cases = [
    { url: 'http://localhost:3010', width: 1440 },
    { url: 'http://localhost:3010', width: 320 },
    { url: 'http://localhost:3000', width: 390 },
  ]
  for (const item of cases) {
    const tab = await page.context().newPage()
    try {
      await tab.setViewportSize({ width: item.width, height: 850 })
      await tab.emulateMedia({ reducedMotion: 'reduce' })
      const posts = []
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
      await tab.getByRole('button', { name: 'Continue to analysis', exact: true }).click()
      const review = tab.getByRole('button', { name: 'Request detailed AI review', exact: true })
      await review.waitFor({ timeout: 20000 })
      check(posts.filter(path => path === '/api/analyze').length === 1, 'Baseline not dispatched exactly once')
      await review.click()
      await tab.getByRole('button', { name: 'Cancel', exact: true }).click()
      check(!posts.includes('/api/workspace/review'), 'Review sent after Cancel')
      await review.click()
      const reviewed = tab.waitForResponse(response => response.url().endsWith('/api/workspace/review'))
      await tab.getByRole('button', { name: 'Confirm AI review', exact: true }).click()
      await reviewed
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
      await rewritten
      const wording = tab.getByRole('textbox', { name: 'Your proposed wording', exact: true })
      await wording.fill('- Led SQL reporting for 40 internal teams.')
      await tab.getByRole('button', { name: 'Check this edit', exact: true }).click()
      await tab.getByRole('heading', { name: 'Source facts changed', exact: true }).waitFor()
      await wording.fill('- Supported SQL reporting for 4 internal teams.')
      await tab.getByRole('button', { name: 'Check this edit', exact: true }).click()
      await tab.getByRole('button', { name: 'Accept typed edit & reanalyze', exact: true }).click()
      await tab.getByText('Selected changes applied and reanalyzed.', { exact: false }).waitFor()
      const downloaded = tab.waitForEvent('download')
      await tab.getByRole('button', { name: 'Download as PDF', exact: true }).click()
      check((await downloaded).suggestedFilename().endsWith('.pdf'), 'Missing reviewed PDF')
      check(posts.filter(path => path === '/api/workspace/review').length === 1, 'Duplicate review dispatch')
      check(posts.filter(path => path === '/api/rewrite-proposals').length === 1, 'Duplicate rewrite dispatch')
      check(await tab.evaluate(() => !localStorage.length && !sessionStorage.length && !document.cookie), 'Unexpected browser persistence')
      output.push({ ...item, passed: true, checks: 'confirmation, cancellation, keyboard, responsive, AI error recovery, blocked and accepted edits, PDF, no browser storage' })
    } finally { await tab.close() }
  }
  return output
}
