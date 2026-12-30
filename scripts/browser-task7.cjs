const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const url = new URL(process.argv[2] || 'http://127.0.0.1:3077')
assert(['127.0.0.1', 'localhost'].includes(url.hostname))
const dir = 'tmp/task7'
fs.mkdirSync(dir, {recursive:true})

async function journey(browser, width) {
  const record = (process.env.RECORD_SAMPLE || process.env.REHEARSE_SAMPLE) && width === 1440
  const keyboard = width === 1024
  const mobile = width < 800
  const page = await browser.newPage({viewport:{width,height:900}, hasTouch: mobile, isMobile: mobile,
    reducedMotion:'reduce', recordVideo:record && process.env.RECORD_SAMPLE ? {dir, size:{width,height:900}} : undefined})
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', e => errors.push(e.name))
  page.on('response', r=>{if(r.status()>=400) console.log(r.status(),new URL(r.url()).pathname)})
  const button = name => page.getByRole('button',{name,exact:true})
  const pause = () => record ? page.waitForTimeout(2200) : Promise.resolve()
  async function press(target) {
    const el = typeof target === 'string' ? button(target) : target
    await el.waitFor()
    if (keyboard) {
      let count = 0
      while (!await el.evaluate(e => e === document.activeElement)) {
        assert(++count < 160, 'Keyboard cannot reach '+target)
        await page.keyboard.press('Tab')
      }
      await page.keyboard.press(await el.evaluate(e => e.type === 'checkbox') ? 'Space' : 'Enter')
    } else if (mobile) await el.tap()
    else await el.click()
  }
  async function check(stage) {
    const excess = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (excess > 1) console.log(stage, await page.evaluate(() => [...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,6).map(e=>e.tagName+'.'+e.className)))
    assert(excess <= 1, stage+' overflow '+excess)
    await page.screenshot({path:dir+'/'+width+'-'+stage+'.png'})
  }
  async function tab(name) {
    if (await button('Open navigation').isVisible()) await press('Open navigation')
    await press(page.getByRole('navigation').getByRole('button',{name,exact:true}))
  }
  try {
    await page.goto(url.href)
    await pause()
    await press('Explore a sample')
    await page.getByText('Meet Maya, a fictional analyst').waitFor()
    await check('sample')
    await pause()
    await press('Analyze Resume')
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    for (const box of await dialog.getByRole('checkbox').all()) await press(box)
    await press('Continue to analysis')
    await press('Use evidence only')
    await page.getByRole('heading',{name:'Experience evidence'}).waitFor()
    await check('results')
    await pause()
    if (record) {
      await press(page.getByRole('button',{name:/Refine your SQL example/}))
      await page.getByText('Suggested wording',{exact:true}).filter({visible:true}).waitFor()
      await pause()
    }
    if (!record && !keyboard) {
      await press(page.locator('summary').filter({hasText:'Career and salary'}))
      await press('Find career matches')
      const cards = page.locator('details details').filter({has: page.getByText('Why this role appeared',{exact:true})})
      await cards.first().waitFor()
      for (const card of (await cards.all()).slice(0,2)) {
        const summary = card.locator('summary').first()
        await press(summary)
        const role = (await summary.innerText()).split(' · ')[0]
        const practice = card.getByRole('heading',{name:/What to practise next/})
        assert((await practice.innerText()).includes(role))
        await check('career')
        await press(summary)
      }
      await tab('Graphs')
      const lists = page.locator('details').filter({has:page.locator('summary').filter({hasText:/^(Resume|JD) Nodes/})})
      assert.equal(await lists.count(),2)
      assert.equal(await lists.locator('li:visible').count(),0)
      for (const list of await lists.all()) {
        const heading = list.locator('summary')
        await press(heading)
        const count = Number((await heading.innerText()).match(/\d+/)[0])
        assert(count > 0)
        assert.equal(await list.locator('li:visible').count(),count)
      }
      await lists.first().locator('summary').press('Space')
      assert(await lists.first().locator('ul').isHidden())
      assert(await lists.last().locator('ul').isVisible())
      await check('graphs-expanded')
      await press(lists.last().locator('summary'))
      await check('graphs')
    }
    await tab('Results')
    await press('Edits')
    await press(page.locator('.edit-option').filter({hasText:'Edit manually'}))
    await pause()
    await press('Try an exaggerated claim')
    await press('Check this edit')
    await page.getByText('Source facts changed',{exact:true}).waitFor()
    if (record) await page.getByText('Source facts changed',{exact:true}).evaluate(e=>e.scrollIntoView({block:'center'}))
    await check('blocked')
    await pause()
    await press('Use source-preserving alternative')
    await press('Check this edit')
    await button('Accept typed edit & reanalyze').waitFor()
    await pause()
    await press('Accept typed edit & reanalyze')
    const region = page.getByRole('region',{name:'Revision comparison'})
    await region.locator('ins').first().waitFor()
    assert((await region.innerText()).includes('4 internal teams'))
    if (!keyboard) await region.scrollIntoViewIfNeeded()
    await check('reviewed')
    await pause()
    if (width < 900) await press('← Back to Results')
    await tab('Resume')
    if (record) {
      await press('Customize')
      for (const name of ['Classic','Modern','Professional','Compact']) {
        assert(await page.getByRole('radio',{name:new RegExp('^'+name)}).isVisible())
      }
      await page.getByRole('radio',{name:/^Modern/}).check()
      await pause()
      await button('Download as PDF').scrollIntoViewIfNeeded()
      await pause()
    }
    const file = page.waitForEvent('download')
    await press('Download as PDF')
    await (await file).saveAs(dir+'/'+width+'.pdf')
    await pause()
    if (record) {
      await press('Clear session')
      await pause()
      return
    }
    await tab('Results')
    if (width < 900) {
      await press('Edits')
      await press(page.locator('.edit-option').filter({hasText:'Applied changes'}))
    }
    await press('Undo this typed edit')
    await press(page.locator('.edit-option').filter({hasText:'Edit manually'}))
    await button('Try an exaggerated claim').waitFor()
    await press(page.locator('.edit-workspace').getByRole('button',{name:'Dismiss walkthrough'}))
    if (width < 900) await press('← Back to Results')
    await tab('Analyze')
    assert(!await page.getByRole('complementary',{name:'Sample walkthrough'}).isVisible())
    assert.deepEqual(errors,[])
    console.log(width,'passed')
  } catch (error) {
    console.log(width,errors,await page.getByRole('alert').allTextContents(), (await page.locator('body').innerText()).slice(-450))
    await page.screenshot({path:dir+'/failure.png'})
    throw error
  } finally { const video = page.video(); await page.close(); if (video) await video.saveAs(dir+'/walkthrough.webm') }
}
;(async () => {
  const browser = await chromium.launch({channel:'chrome'})
  try { for(const width of (process.argv.slice(3).length ? process.argv.slice(3).map(Number) : [320,390,768,1024,1440])) await journey(browser,width) }
  finally {await browser.close()}
})().catch(e=>{console.error(e); process.exitCode=1})
