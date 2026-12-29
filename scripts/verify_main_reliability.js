// Playwright Page function for the private workspace, with fictional inputs.
async (page, base = 'http://127.0.0.1:3034') => {
  const button = name => page.getByRole('button', { name, exact: true })
  const tab = async name => {
    if (page.viewportSize().width < 768) await button('Open navigation').click()
    await button(name).click()
  }
  const check = (ok, message) => { if (!ok) throw Error(message) }
  await page.route('**/health', async route => {
    const response = await route.fetch()
    const data = await response.json()
    check(data.service === 'CareerLens API', 'Wrong backend')
    await route.fulfill({ response, json: { ...data, local_ai: { available: true } } })
  })
  let release
  const delayed = new Promise(resolve => { release = resolve })
  await page.route('**/api/workspace/review', async route => {
    await delayed
    await route.fulfill({ status: 503, json: {detail: 'Delayed review failure'} }).catch(() => {})
  })
  let rewrites = 0
  await page.route('**/api/rewrite-proposals', route => { rewrites++; return route.fulfill({ status: 429, headers: {'Retry-After':'17'}, body: '<html>Busy</html>' }) })
  await page.goto(base)
  await button('Explore a sample').click()
  await button('Analyze Resume').click()
  for (const checkbox of await page.getByRole('dialog').getByRole('checkbox').all()) await checkbox.check()
  await button('Continue to analysis').click()
  await page.getByText('Résumé feedback',{exact:true}).click()
  await page.getByText('Detailed AI Review', { exact: true }).waitFor()
  await button('Request detailed AI review').click()
  const started = page.waitForRequest(r => r.url().endsWith('/api/workspace/review'))
  await button('Confirm AI review').click()
  await started
  await tab('Resume')
  const exportPDF = async () => {
    const [file, request] = await Promise.all([
      page.waitForEvent('download'),
      page.waitForRequest(r => r.url().endsWith('/api/export-reviewed')),
      button('Download as PDF').click(),
    ])
    return {file, revision: request.postDataJSON()}
  }
  const initial = await exportPDF()
  await button('Stop waiting').click()
  release()
  await button('Generate AI suggestions').click()
  await button('Confirm AI suggestions').click()
  await page.getByText(/in 17 seconds/).first().waitFor()
  await button('Generate AI suggestions').click()
  await button('Confirm AI suggestions').click()
  await page.getByText(/Try again in [0-9]+ seconds/).first().waitFor()
  check(rewrites === 1, 'Ignored Retry-After')
  await page.getByRole('textbox', {name:'Your proposed wording'}).fill('- Supported SQL reporting for 4 internal teams.')
  await tab('Graphs')
  await tab('Resume')
  await page.waitForFunction(() => document.activeElement?.id === 'workspace-main')
  check(await page.getByRole('textbox', {name:'Your proposed wording'}).inputValue() === '- Supported SQL reporting for 4 internal teams.', 'Lost draft on navigation')
  await button('Check this edit').click()
  await button('Accept typed edit & reanalyze').click()
  await page.getByText('Selected changes applied and reanalyzed.', {exact:false}).waitFor()
  const edited = await exportPDF()
  check(edited.revision.customEdits.length === 1, 'Edit missing')
  await tab('Analyze')
  await button('PDF').click()
  await page.locator('input[type=file]').first().setInputFiles({name:'invalid.pdf',mimeType:'application/pdf',buffer:Buffer.from('invalid')})
  await button('Analyze Resume').click()
  await page.getByText(/not a valid PDF/i).first().waitFor()
  await tab('Resume')
  const after = await exportPDF()
  check(JSON.stringify(after.revision) === JSON.stringify(edited.revision), 'Failed PDF changed export')
  await button('Undo all accepted changes').click()
  await button('Undo all accepted changes').waitFor({state:'hidden'})
  const undone = await exportPDF()
  check(!undone.revision.customEdits.length && undone.revision.resume === initial.revision.resume, 'Undo failed')
  await tab('Analyze')
  await page.locator('input[type=file]').first().setInputFiles({name:'valid.pdf',mimeType:'application/pdf',buffer:await edited.file.createReadStream().then(async stream => { const chunks = []; for await (const chunk of stream) chunks.push(chunk); return Buffer.concat(chunks) })})
  const completed = page.waitForResponse(r => r.url().endsWith('/api/analyze-pdf'))
  await button('Analyze Resume').click()
  check((await completed).ok(), 'Replacement failed')
  await page.getByText('Résumé feedback',{exact:true}).click()
  await page.getByText('Detailed AI Review', {exact:true}).waitFor()
  await tab('Resume')
  const replaced = await exportPDF()
  check(replaced.revision.resume.includes('Supported SQL') && !replaced.revision.customEdits.length, 'Wrong replacement')
  check(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth), 'Horizontal overflow')
  return 'AI cancellation, quota, edit, invalid PDF, undo, successful replacement and export passed'
}
