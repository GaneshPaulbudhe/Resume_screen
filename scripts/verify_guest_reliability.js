// Playwright Page function. Supply a local origin with the API running.
// Analysis, audit and export use the API. Extraction and AI failures are simulated.
async (page, origin = 'http://127.0.0.1:3010', viewport) => {
  const check = (ok, message) => { if (!ok) throw new Error(message) }
  const results = []
  for (const width of viewport ? [viewport] : [1440, 360]) {
    const tab = await page.context().newPage()
    try {
      tab.setDefaultTimeout(12000)
      await tab.setViewportSize({ width, height: 840 })
      await tab.emulateMedia({ reducedMotion: 'reduce' })
      const button = name => tab.getByRole('button', { name, exact: true })
      const dialog = tab.getByRole('dialog')
      const confirm = async name => {
        await dialog.waitFor()
        for (const checkbox of await dialog.getByRole('checkbox').all()) await checkbox.check()
        await dialog.getByRole('button', { name, exact: true }).click()
        await dialog.waitFor({ state: 'hidden' })
      }
      await tab.route('**/api/workspace/capabilities', route => route.fulfill({ json: { ai_review: true } }))
      await tab.goto(origin + '/guest')
      await button('Try the SQL example').click()
      const resume = tab.locator('#resume'), reviewed = tab.locator('pre')
      const original = await resume.inputValue()
      check(original.includes('SQL'), 'No fictional sample')
      await button('Analyze and review evidence').click()
      await confirm('Continue to analysis')
      const wording = '- Supported SQL reporting for 4 internal teams.'
      await tab.locator('#guest-proposed-wording').fill(wording)
      await button('Check this edit').click()
      await button('Accept edit and reanalyze').click()
      await button('Undo all accepted edits').waitFor()
      const revised = await reviewed.textContent()
      check(revised.includes(wording), 'Missing accepted revision')

      const input = tab.locator('input[type=file]')
      await tab.getByText('Extract text from a PDF', { exact: true }).click()
      const pick = async () => {
        const password = tab.locator('input[type=password]')
        if (await password.count()) await password.fill('fictional')
        await input.setInputFiles({ name: 'fictional.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 synthetic') })
        await dialog.waitFor()
      }
      const unchanged = async () => {
        check(await resume.inputValue() === original && await reviewed.textContent() === revised, 'Lost prior revision')
        check(await input.inputValue() === '', 'Pending file retained')
        check(await tab.evaluate(() => !document.querySelector('input[type=password]')?.value), 'Pending password retained')
        check(await button('Download validated PDF').isEnabled(), 'Export disabled')
      }
      await pick()
      await tab.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      await unchanged()
      const replacement = 'Fictional replacement\nExperience\n- Prepared reports.'
      for (const failure of [
        { status: 400, json: { detail: 'Unreadable fictional PDF' } },
        { status: 200, contentType: 'application/json', body: '{broken' },
        { status: 408, body: '' },
        { status: 503, contentType: 'text/html', body: '<p>Unavailable</p>' },
        { status: 429, headers: { 'Retry-After': '1' }, body: '' },
        { status: 200, json: { text: '  ' } },
      ]) {
        await tab.route('**/api/workspace/extract', r => r.fulfill(failure), { times: 1 })
        await pick()
        await confirm('Upload and extract')
        await tab.locator('main [role=alert]').waitFor()
        await unchanged()
        if (failure.status === 429) {
          await tab.getByText(/Try again in 1 seconds?/).waitFor()
          await tab.waitForTimeout(1050) // Server-specified retry period.
        }
      }
      await tab.route('**/api/workspace/extract', r => r.abort('internetdisconnected'), { times: 1 })
      await pick()
      await confirm('Upload and extract')
      await tab.getByText(/Connection interrupted/).first().waitFor()
      await unchanged()
      let release
      const delayed = new Promise(resolve => { release = resolve })
      await tab.route('**/api/workspace/review', async route => {
        await delayed
        await route.fulfill({ json: { reviewers: [{ persona: 'Late reviewer', recommendations: [] }] } }).catch(() => {})
      })
      await button('Request detailed AI review').click()
      await confirm('Confirm AI review')
      const stop = button('Stop waiting')
      await stop.waitFor()
      const exportRevision = async count => {
        const sent = tab.waitForRequest('**/api/workspace/export')
        const download = tab.waitForEvent('download')
        await button('Download validated PDF').click()
        const body = (await sent).postDataJSON()
        check(body.resume === original && body.edits.length === count, 'Export lost source or edits')
        check((await download).suggestedFilename().endsWith('.pdf'), 'No PDF')
      }
      await exportRevision(1)
      await stop.click()
      release()
      await tab.route('**/api/rewrite-proposals', r => r.fulfill({ status: 503, json: { detail: 'Fictional outage' } }))
      await button('Generate AI suggestions').click()
      await confirm('Confirm AI suggestions')
      await tab.getByText('Fictional outage', { exact: false }).waitFor()
      await unchanged()
      await button('Undo all accepted edits').click()
      await button('Undo all accepted edits').waitFor({ state: 'hidden' })
      check(await reviewed.textContent() === original, 'Undo mismatch')
      await exportRevision(0)
      check(!await tab.getByText('Late reviewer').count(), 'Late feedback visible')
      await tab.route('**/api/workspace/extract', r => r.fulfill({ json: { text: replacement } }), { times: 1 })
      await pick()
      await confirm('Upload and extract')
      await reviewed.waitFor({ state: 'hidden' })
      check(await resume.inputValue() === replacement, 'Valid replacement lost')
      check(await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Unexpected overflow')
      let finishUpload
      const waiting = new Promise(resolve => { finishUpload = resolve })
      await tab.route('**/api/workspace/extract', async route => {
        await waiting
        await route.fulfill({ json: { text: 'Fictional stale upload' } }).catch(() => {})
      })
      await pick()
      const request = tab.waitForRequest('**/api/workspace/extract')
      await confirm('Upload and extract')
      await request
      const aborted = tab.waitForEvent('requestfailed', r => r.url().endsWith('/api/workspace/extract'))
      await button('Clear session').click()
      finishUpload()
      await aborted
      check(!await resume.inputValue(), 'Clear failed')
      // Close a tab during analysis while another tab keeps an independent draft.
      await page.goto(origin + '/guest')
      await page.getByRole('button', { name: 'Try a clinic example' }).click()
      const other = page.locator('#resume')
      const clinic = await other.inputValue()
      check(clinic.includes('clinics'), 'Missing independent draft')
      await button('Try the SQL example').click()
      let calls = 0, finishAnalysis, markStarted
      const started = new Promise(resolve => { markStarted = resolve })
      const pending = new Promise(resolve => { finishAnalysis = resolve })
      await tab.route('**/api/workspace/analyze', async route => {
        calls++
        markStarted()
        await pending
        await route.abort().catch(() => {})
      })
      await button('Analyze and review evidence').click()
      await dialog.waitFor()
      for (const checkbox of await dialog.getByRole('checkbox').all()) await checkbox.check()
      await button('Continue to analysis').dblclick()
      await Promise.race([started, tab.waitForTimeout(5000)])
      check(calls === 1, 'Expected one analysis request, received ' + calls)
      await tab.close()
      finishAnalysis()
      check(await other.inputValue() === clinic, 'Cross-tab change')
      results.push({ width, passed: true })
    } finally { await tab.close() }
  }
  return results
}
