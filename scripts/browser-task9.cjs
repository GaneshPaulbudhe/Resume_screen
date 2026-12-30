// Run with Playwright and Chrome. Only fictional data and loopback URLs.
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const base = new URL(process.argv[2] || 'http://127.0.0.1:3016')
assert(['127.0.0.1','localhost'].includes(base.hostname))
const dir = 'tmp/task9/' + base.port
fs.mkdirSync(dir,{recursive:true})

async function check(page, guest, width) {
  const mobile = width < 900
  const name = (guest ? 'guest-' : 'main-') + width
  const acceptBaseline = async () => {
    const choice = page.getByRole('button',{name:'Use evidence only',exact:true})
    if (await choice.isVisible()) await choice.click()
  }
  const button = text => page.getByRole('button',{name:text,exact:typeof text==='string'})
  const click = async locator => mobile ? locator.tap() : locator.click()
  const problems = [], requests = []
  page.on('pageerror', err => problems.push(err.message))
  page.on('request', req => { if (req.method()==='POST') requests.push(new URL(req.url()).pathname) })
  const snapshot = async stage => {
    assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),name+' overflow '+stage)
    await page.screenshot({path:dir+'/'+name+'-'+stage+'.png'})
  }
  await page.goto(new URL(guest?'/guest':'/',base).href)
  await click(button(guest?'Try the SQL example':'Explore a sample'))
  await click(button(guest?'Analyze and review evidence':'Analyze Resume'))
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  for (const box of await dialog.getByRole('checkbox').all()) await box.check()
  await click(button('Continue to analysis'))
  const heading = page.getByRole('heading',{name:'Results',exact:true})
  await heading.waitFor()
  await acceptBaseline()
  assert.match(await button(/Skill coverage/).innerText(),/2 of 2 skills found/)
  assert.match(await button(/Experience evidence/).innerText(),/1 of 2 skills demonstrated/)
  assert.match(await button(/Qualifications/).innerText(),/1 of 3 requirements supported/)
  const initial = requests.length
  const coverage = button(/Skill coverage/)
  const panels = await coverage.evaluate(el => {
    const overview = el.closest('.theme-panel')?.parentElement
    if (!overview) return []
    return [...overview.querySelectorAll('.theme-panel')].filter(panel =>
      panel.getClientRects().length && !panel.parentElement.closest('.theme-panel')
    ).map(panel => getComputedStyle(panel).backgroundImage)
  })
  assert(panels.length >= (mobile ? 3 : 4), name+' missing themed Results panels')
  assert(panels.every(background => background.startsWith('linear-gradient(')), name+' missing panel gradient')
  await snapshot('overview')
  if (mobile) await click(page.locator('summary').filter({hasText:'Check the leadership requirement'}))
  await page.getByText('Related passage only.',{exact:false}).filter({visible:true}).first().waitFor()
  await click(button(/Experience evidence/))
  await page.waitForFunction(()=>document.activeElement.dataset.finding==='experience')
  assert(await page.locator('[data-finding=experience]').evaluate(el=>el.getBoundingClientRect().top>=70))
  const rows = page.locator('section').filter({has:page.locator('[data-finding=experience]')}).last().locator('details')
  await rows.first().locator('summary').press('Enter')
  await rows.last().locator('summary').press('Enter')
  assert.equal(await rows.locator('blockquote:visible').count(),2)
  await snapshot('evidence')
  await click(button(/Back to overview/))
  if (!mobile) assert(await button(/Experience evidence/).evaluate(el=>el===document.activeElement))
  await click(button(/Qualifications/))
  await page.waitForFunction(()=>document.activeElement.dataset.finding==='qualifications')
  await click(button(/Back to overview/))
  if (!guest) {
    for (const title of ['Résumé feedback','Job wording','Career and salary','Advanced analysis']) {
      const summary = page.locator('summary').filter({hasText:title,visible:true}).first()
      await click(summary)
      await snapshot(title.replaceAll(' ','-'))
      await click(summary)
    }
  }
  assert.equal(requests.length,initial,'Inspection dispatched a POST')
  if (!mobile) {
    await click(button(/Show how you used Excel/))
    await page.getByText('SQL, Excel',{exact:true}).filter({visible:true}).first().waitFor()
    await click(button(/Check the leadership requirement/))
  }
  const open = button('Open in Resume').filter({visible:true}).first()
  await click(open)
  const draft = page.locator(guest?'#guest-proposed-wording':'#typed-proposal')
  await draft.waitFor()
  assert(await draft.evaluate(el=>el===document.activeElement),'editor did not receive focus')
  assert.match(await draft.inputValue(),/SQL reporting/)
  await draft.fill('- Unsubmitted example')
  if (!guest) {
    if (await button('Open navigation').isVisible()) await click(button('Open navigation'))
    await click(page.getByRole('navigation').getByRole('button',{name:'Results'}))
    assert(await open.evaluate(el=>el===document.activeElement),'lost return focus')
    assert.equal(await rows.locator('blockquote:visible').count(),2)
  }
  await click(open)
  assert.equal(await draft.inputValue(),'- Unsubmitted example')
  if (await button('Open navigation').isVisible()) await click(button('Open navigation'))
  await click(button('Clear session'))
  await heading.waitFor({state:'hidden'})
  assert.deepEqual(problems,[])
  console.log(name,'passed')
}

;(async()=>{
  const browser = await chromium.launch({channel:'chrome'})
  try {
    for (const width of [1440,390,320,768,1024]) {
      for (const guest of [false,true]) {
        if (process.argv.includes('--quick') && ![1440,390].includes(width)) continue
        const page = await browser.newPage({viewport:{width,height:900},hasTouch:width<900,reducedMotion:'reduce'})
        page.setDefaultTimeout(10000)
        try { await check(page, guest, width) }
        catch(e) { await page.screenshot({path:dir+'/failure.png'}); throw e }
        finally { await page.close() }
      }
    }
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
