// Run against the private app with its API running. Only the market APIs are mocked.
// The test holds JSON parsing open even after the response arrives.
async (page, url = 'http://127.0.0.1:3034', width = 1440) => {
  const tab = await page.context().newPage()
  tab.setDefaultTimeout(10000)
  const check = (condition, message) => { if (!condition) throw new Error(message) }
  const button = name => tab.getByRole('button', { name, exact: true })
  const input = name => tab.getByLabel(name, { exact: true })
  const select = async (name, value) => {
    await input(name).click()
    await tab.getByRole('option', {name: value}).click()
  }
  const hold = async click => {
    await tab.evaluate(() => { window.holdNextMarketResponse = true })
    await click()
    await tab.waitForFunction(() => !!window.releaseMarketResponse)
  }
  const release = () => tab.evaluate(async () => {
    window.releaseMarketResponse()
    delete window.releaseMarketResponse
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
  const reference = {id:'one',role:'Analyst',experience_min:0,experience_max:5,annual_low:300000,annual_high:600000,pay_basis:'ctc',title:'Test reference',as_of:'2025',url:'https://example.org'}
  try {
    await tab.setViewportSize({ width, height: 900 })
    await tab.emulateMedia({ reducedMotion: 'reduce' })
    await tab.route('**/api/jobs', route => {
      const {query} = route.request().postDataJSON()
      return query === 'failure' ? route.fulfill({ status: 503, body: '<html>Unavailable</html>' }) :
        route.fulfill({json:{jobs:[{id:query,title:'Job ' + query,company:'Sample',location:'India',description:'Test',source:'Fixture',url:'https://example.org'}]}})
    })
    await tab.route('**/api/career-roles', route => {
      const {query} = route.request().postDataJSON()
      return route.fulfill({json:{roles:[{code:query,title:'Occupation ' + query},{code:'alternate',title:'Alternate'}]}})
    })
    await tab.route('**/api/career-recommendations', route => route.fulfill({json:{available:true,note:'Test recommendation ' + route.request().postDataJSON().targetRoleCodes[0],roles:[]}}))
    await tab.route('**/api/salary-references', route => route.fulfill({json:{references:[reference,{...reference,id:'two',role:'Engineer'}]}}))
    await tab.route('**/api/salary-compare', route => route.fulfill({json:{comparison:'Test salary result',reference,offers:[]}}))
    await tab.goto(url)
    await button('Explore a sample').click()
    await tab.evaluate(() => {
      const delay = () => new Promise(resolve => { window.releaseMarketResponse = resolve })
      const parse = Response.prototype.json
      Response.prototype.json = async function () {
        const result = await parse.call(this)
        if (window.holdNextMarketResponse && (result?.jobs || result?.roles || result?.comparison)) {
          window.holdNextMarketResponse = false
          await delay()
        }
        return result
      }
      const read = File.prototype.text
      File.prototype.text = async function () {
        const text = await read.call(this)
        if (this.name === 'delayed.json') await delay()
        return text
      }
    })
    await tab.getByText('Find a job description', {exact:true}).click()
    const keywords = input('Job search keywords')
    await keywords.fill('old')
    await hold(() => button('Search').click())
    await keywords.fill('new')
    await button('Search').click()
    await tab.getByText('Job new',{exact:true}).waitFor()
    await release()
    check(!await tab.getByText('Job old',{exact:true}).count(), 'Old listing replaced the latest job')
    await keywords.fill('failure')
    await button('Search').click()
    await button('Retry search').waitFor()
    check(!await tab.getByText('Job new',{exact:true}).count(), 'Old listing remained after failure')
    await select('Job board source', /Remote OK/)
    check(!await button('Retry search').count(), 'Old error remained after changing feed')
    await button('Analyze Resume').click()
    await button('Continue to analysis').click()
    await tab.getByText('Career and salary',{exact:true}).click()
    await tab.getByText('Career Matches From Your Skills',{exact:true}).waitFor({timeout:30000})
    for (const role of ['current','target']) {
      const isCurrent = role === 'current'
      await tab.getByText(isCurrent ? 'Confirm current occupation (optional)' : 'Compare a specific target role (optional)',{exact:true}).click()
      const query = input(isCurrent ? 'Current role search' : 'Target role search')
      const go = button('Search ' + role + ' roles')
      await query.fill('old')
      await hold(() => go.click())
      await query.fill(role)
      await go.click()
      await select('Confirmed ' + role + ' role', 'Occupation ' + role)
      await release()
      check((await input('Confirmed ' + role + ' role').innerText()).includes('Occupation ' + role), 'Stale occupation selection')
    }
    await hold(() => button('Find career matches').click())
    await select('Confirmed target role','Alternate')
    await button('Find career matches').click()
    await tab.getByText('Test recommendation alternate').waitFor()
    await release()
    check(!await tab.getByText('Test recommendation target').count(), 'Stale recommendation')
    await input('Current role search').fill('changed')
    check(!await input('Confirmed current role').count() && !await tab.getByText('Test recommendation alternate').count(), 'Obsolete current occupation or results')
    await button('Load India salary references').click()
    await input('Salary experience years').fill('3')
    const compare = button('Compare salary')
    const result = tab.getByText('Test salary result',{exact:true})
    for (const change of [
      () => input('Offer salary text').fill('8 LPA'),
      () => input('Salary experience years').fill('4'),
      () => input('Salary location').fill('Pune'),
      () => select('Compensation basis', /annual CTC/),
      () => select('Salary reference', /Engineer/),
    ]) {
      await hold(() => compare.click())
      await change()
      await release()
      check(!await result.count() && await compare.isEnabled(), 'Obsolete salary result or stuck button')
    }
    const file = name => input('Import salary benchmark').setInputFiles({name, mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...reference,title:name}))})
    await file('delayed.json')
    await tab.waitForFunction(() => !!window.releaseMarketResponse)
    await file('latest.json')
    await tab.getByText(/Using latest.json/).waitFor()
    await release()
    check(!await tab.getByText(/Using delayed.json/).count(), 'Stale benchmark import')
    await compare.click()
    await result.waitFor()
    check(await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth),'Horizontal overflow')
    return {width, jobs:true, occupations:true, salary:true, imports:true}
  } finally { await tab.close() }
}
