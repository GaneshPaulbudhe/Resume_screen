// Playwright Page function for both workspaces, using fictional documents.
async (page, base = 'http://127.0.0.1:3000') => {
  const check = (ok, message) => { if (!ok) throw Error(message) }
  const button = name => page.getByRole('button', {name, exact:true})
  for (const guest of [false, true]) {
    await page.goto(base + (guest ? '/guest' : '/'))
    await button(guest ? 'Try the SQL example' : 'Explore a sample').click()
    await page.locator(guest ? '#resume' : '[aria-label="Resume text"]').fill(
      'Fictional analyst\nExperience\n- Built Python APIs. Learning SQL.\nSkills: Postgres')
    await page.locator(guest ? '#job' : '[aria-label="Job description"]').fill(
      'Required\nPython or Java\nSQL\nPreferred\nPostgreSQL')
    await button(guest ? 'Analyze and review evidence' : 'Analyze Resume').click()
    await page.getByRole('dialog').waitFor()
    for (const box of await page.getByRole('dialog').getByRole('checkbox').all()) await box.check()
    await button('Continue to analysis').click()
    const panel = title => page.locator('section').filter({has:page.getByRole('heading',{name:title,exact:true})}).last()
    await page.getByRole('button',{name:/Experience evidence/}).click()
    const skills = panel('Skill evidence')
    await skills.waitFor()
    check((await skills.innerText()).includes('using 1 of 4'), 'Applied count')
    const sql = skills.locator('details').filter({hasText:'Learning SQL.'})
    await sql.locator('summary').press('Enter')
    check((await sql.locator('blockquote').innerText()) === 'Learning SQL.', 'Skill excerpt')
    const qualifications = panel('Qualification Evidence')
    check((await qualifications.innerText()).includes('Required (2)'), 'Group count')
    const group = qualifications.locator('details').filter({hasText:'Python or Java'})
    await group.locator('summary').click()
    check((await group.innerText()).includes('Built Python APIs.'), 'Grouped evidence')
    for (const [job, expected] of [
      ['Required qualifications\n- Build dashboards with Tableau.', '0 of 1 skills found'],
      ['Required qualifications\n- Greet visitors at the reception desk.', 'Unavailable'],
    ]) {
      if (!guest) {
        if (await button('Open navigation').isVisible()) await button('Open navigation').click()
        await page.getByRole('navigation').getByRole('button',{name:'Analyze',exact:true}).click()
      }
      await page.locator(guest ? '#job' : '[aria-label="Job description"]').fill(job)
      await button(guest ? 'Analyze and review evidence' : 'Analyze Resume').click()
      await page.getByRole('button',{name:/Skill coverage/}).filter({hasText:expected}).waitFor()
    }
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Horizontal overflow')
  }
  return {main:true, guest:true, width:page.viewportSize().width}
}
