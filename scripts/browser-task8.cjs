// Usage: node scripts/browser-task8.cjs http://127.0.0.1:3000 [main|guest] [--zoom] [--hosted] [--exports-only]
// Requires Playwright and Chrome. --zoom uses Playwright Chromium for real tab zoom
// (set CHROMIUM_PATH if using another Chromium binary).
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const url = new URL(process.argv[2] || 'http://127.0.0.1:3000')
assert(['127.0.0.1', 'localhost'].includes(url.hostname))
const zoom = process.argv.includes('--zoom')
const dir = path.resolve('tmp/task8', url.port + (zoom ? '-zoom' : ''))
fs.mkdirSync(dir, {recursive:true})

async function journey(page, guest) {
  const prefix = dir + (guest ? '/guest-' : '/main-')
  const endpoint = guest ? '/api/workspace/export' : '/api/export-reviewed'
  const isExport = req => new URL(req.url()).pathname === endpoint
  const acceptBaseline = async () => {
    const choice = page.getByRole('button',{name:'Use evidence only',exact:true})
    if (await choice.isVisible()) await choice.click()
  }
  const button = name => page.getByRole('button', {name, exact:true})
  const radio = name => page.getByRole('radio', {name:new RegExp('^' + name)})
  const combo = name => page.getByRole('combobox', {name, exact:true})
  const downloadName = guest ? 'Download validated PDF' : 'Download as PDF'
  const compare = page.getByRole('region', {name:'Revision comparison'})
  const canvas = page.locator('canvas[aria-label^="Page "]:visible').first()
  const posts = [], exports = [], errors = []
  const active = new Set()
  page.on('requestfinished', req => active.delete(req))
  page.on('requestfailed', req => active.delete(req))
  page.setDefaultTimeout(20000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => {
    if (response.status() >= 400) console.log(response.status(),new URL(response.url()).pathname,
      [...active].map(req => new URL(req.url()).pathname))
  })
  page.on('request', req => {
    if (new URL(req.url()).pathname.startsWith('/api/')) active.add(req)
    if (isExport(req)) exports.push(req.postDataJSON())
    else if (req.method() === 'POST') posts.push(new URL(req.url()).pathname)
  })
  async function choose(name, option) {
    await combo(name).click()
    await page.getByRole('option',{name:option,exact:true}).click()
  }
  async function tab(name) {
    if (await button('Open navigation').isVisible()) await button('Open navigation').click()
    await page.getByRole('navigation').getByRole('button',{name,exact:true}).click()
  }
  async function save(name, label = downloadName) {
    const menu = page.locator('details').filter({has:page.locator('summary').filter({hasText:'More formats'})}).last()
    if (label !== downloadName && !await button(label).isVisible()) await menu.locator('summary').first().click()
    const [file] = await Promise.all([page.waitForEvent('download'), button(label).click()])
    const dest = prefix + name
    await file.saveAs(dest)
    if (await menu.evaluate(e=>e.open)) await menu.locator('summary').first().click()
    const bytes = fs.readFileSync(dest)
    if (name.endsWith('.pdf')) {
      const {getDocument} = await import('pdfjs-dist/legacy/build/pdf.mjs')
      const task = getDocument({data:new Uint8Array(bytes),isEvalSupported:false,
        standardFontDataUrl:path.dirname(require.resolve('pdfjs-dist/package.json'))+'/standard_fonts/'})
      try {
        const doc = await task.promise
        assert(guest ? doc.numPages > 1 : doc.numPages === 1)
        const content = []
        for (let i = 1; i <= doc.numPages; i++) {
          const pdfPage = await doc.getPage(i)
          const {width,height} = pdfPage.getViewport({scale:1})
          assert(Math.abs(width-595)<1 && Math.abs(height-842)<1,'expected A4')
          const {items} = await pdfPage.getTextContent()
          const text = items.map(item => item.str).join('')
          assert(text.trim(),'blank PDF page')
          content.push(text)
        }
        const reviewed = await page.locator('section[aria-label="Résumé appearance"] pre').textContent()
        const normalize = text => text.replace(/\s/g,'')
        assert.equal(normalize(content.join('')),normalize(reviewed))
      } finally { await task.destroy() }
    }
    return bytes
  }
  async function generated(action, style) {
    const [response] = await Promise.all([page.waitForResponse(r => isExport(r.request())), action()])
    assert.equal(response.status(),200)
    assert.equal(response.request().postDataJSON().pdfStyle || 'classic',style)
    const bytes = await response.body()
    assert.equal(bytes.subarray(0,5).toString(),'%PDF-')
    return bytes
  }
  async function snap(name) {
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),name + ' overflow')
    if (zoom) {
      const session = await page.context().newCDPSession(page)
      const image = await session.send('Page.captureScreenshot', {format:'png',fromSurface:true, captureBeyondViewport:false})
      fs.writeFileSync(prefix + name + '.png', Buffer.from(image.data,'base64'))
      await session.detach()
    } else await page.screenshot({path:prefix + name + '.png'})
  }
  async function rendered() {
    await canvas.waitFor()
    assert(await canvas.evaluate(c => {
      const pixels = c.getContext('2d').getImageData(0,0,c.width,c.height).data
      return pixels.some((v,i) => !(i % 4) && v < 200 && pixels[i+3] > 0)
    }), 'empty PDF page')
  }
  async function responsive(width) {
    if (!zoom) await page.setViewportSize({width,height:900})
    const mobile = zoom || width < 800
    if (!await radio('Classic').isVisible()) await button('Customize').click()
    await radio('Classic').scrollIntoViewIfNeeded()
    await snap(width+'-gallery')
    if (mobile) await button('Done').click()
    await rendered()
    await canvas.scrollIntoViewIfNeeded()
    await snap(width+'-preview')
    if (mobile) {
      await button('Zoom in').click()
      await snap(width+'-enlarged')
      await button('Zoom out').click()
    }
  }
  try {
    if (process.argv.includes('--fallback')) await page.route('**/pdf.worker*.mjs', route => route.abort())
    await page.addInitScript(() => {
      window.print = () => {
        const sheets = [...document.querySelectorAll('canvas')]
        window.top.printedPages = sheets.filter(c => c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v<200)).length
      }
    })
    await page.goto(new URL(guest ? '/guest' : '/',url).href)
    if (zoom) {
      const ctx = page.context()
      const worker = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker')
      await worker.evaluate(async () => {
        const [tab] = await chrome.tabs.query({active:true})
        await chrome.tabs.setZoom(tab.id,2)
      })
      await page.waitForFunction(() => devicePixelRatio === 2)
    }
    await button(guest ? 'Try the SQL example' : 'Explore a sample').click()
    if (!guest) await page.getByText('Meet Maya, a fictional analyst').waitFor()
    if (guest) {
      const field = page.locator('#resume')
      const lines = Array.from({length:65}, (_,i) => 'Reporting project ' + (i+1) + ' for Example Transit.')
      await field.fill(await field.inputValue() + '\nProjects\n' + lines.join('\n'))
    }
    await button(guest ? 'Analyze and review evidence' : 'Analyze Resume').click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    for (const box of await dialog.getByRole('checkbox').all()) await box.check()
    await button('Continue to analysis').click()
    await page.getByRole('heading',{name:'Results',exact:true}).waitFor()
    await acceptBaseline()
    if (zoom) await snap('results')
    if (!guest) {
      await button('Edits').click()
      await page.locator('.edit-option').filter({hasText:'Edit manually'}).click()
    }
    await page.getByRole('textbox',{name:/proposed wording/i}).fill('- Supported SQL reporting for 4 internal teams.')
    await button('Check this edit').click()
    await button(guest ? 'Accept edit and reanalyze' : 'Accept typed edit & reanalyze').click()
    await compare.locator('ins').first().waitFor()
    if (!guest) {
      if (await button('← Back to Results').isVisible()) await button('← Back to Results').click()
      await tab('Resume')
    }
    if (guest) await button('Preview résumé').click()
    if (!process.argv.includes('--fallback')) await rendered()
    const direct = await save('classic.pdf')
    assert.equal(direct.subarray(0,5).toString(),'%PDF-')
    assert.equal(exports.at(-1).pdfStyle || 'classic','classic')
    if (!process.argv.includes('--fallback')) {
      await button('Print').click()
      await page.waitForFunction(() => window.printedPages > 0)
      assert(await page.evaluate(() => window.printedPages === Number(document.querySelector('canvas[aria-label^="Page "]').ariaLabel.split(' ').pop())))
    }
    const word = await save('classic.docx', 'Download Word (.docx)')
    assert.equal(word.subarray(0,4).toString(),'PK\x03\x04')
    assert.equal(exports.at(-1).exportFormat,'docx')
    const text = !guest && await save('before.txt','Download text')
    const before = posts.length
    if (process.argv.includes('--fallback')) {
      await button('Customize').click()
      await page.getByText(/couldn’t display the preview/).waitFor()
      assert(direct.equals(await save('fallback.pdf')))
      assert.equal(exports.length,2)
      await radio('Modern').check()
      await button('Clear session').click()
      await button(guest ? 'Try the SQL example' : 'Explore a sample').click()
      await button(guest ? 'Analyze and review evidence' : 'Analyze Resume').click()
      await dialog.waitFor()
      for (const box of await dialog.getByRole('checkbox').all()) await box.check()
      await button('Continue to analysis').click()
      await page.getByRole('heading',{name:'Results',exact:true}).waitFor()
      await acceptBaseline()
      if (!guest) {
        await page.getByRole('heading',{name:'Experience evidence'}).waitFor()
        await tab('Resume')
      }
      if (guest) await button('Preview résumé').click()
      await button('Customize').click()
      assert(await radio('Classic').isChecked())
      console.log(prefix,'viewer failure, direct download and reset passed')
      return
    }
    await button('Customize').click()
    await radio('Classic').waitFor()
    assert(await radio('Classic').isChecked())
    if (zoom) {
      await responsive('200pct')
      console.log(prefix,'200% passed')
      return
    }
    await rendered()
    for (const width of [1440,1024,768,390,320]) await responsive(width)
    await page.setViewportSize({width:1440,height:900})
    await rendered()
    if (!await radio('Classic').isVisible()) await button('Customize').click()
    if (guest) {
      await button('Next page').click()
      await page.locator('canvas[aria-label^="Page 2 of "]').waitFor()
      await button('Previous page').click()
      await page.locator('canvas[aria-label^="Page 1 of "]').waitFor()
    }
    for (const [from,to] of [['Classic','Professional'],['Professional','Modern'],['Modern','Compact']]) {
      const bytes = await generated(() => radio(from).press('ArrowRight'),to.toLowerCase())
      assert(await radio(to).isChecked())
      await rendered()
      const count = exports.length
      assert(bytes.equals(await save(to+'.pdf')),'download differs from preview')
      assert.equal(exports.length,count,'download regenerated the PDF')
      if (process.argv.includes('--exports-only')) {
        const docx = await save(to+'.docx', 'Download Word (.docx)')
        assert.equal(docx.subarray(0,4).toString(),'PK\x03\x04')
        assert.equal(exports.at(-1).exportFormat,'docx')
        assert.equal(exports.at(-1).pdfStyle,to.toLowerCase())
      }
    }
    if (process.argv.includes('--exports-only')) {
      assert.deepEqual(errors,[])
      console.log(prefix,'all four Word and PDF downloads passed')
      return
    }
    const fields = ['Accent colour','Heading font','Spacing']
    const values = () => Promise.all(fields.map(name => combo(name).innerText()))
    const defaults = await values()
    for (const [i,option] of ['Teal','Serif','Comfortable'].entries()) {
      await generated(() => choose(fields[i],option),'compact')
    }
    assert.deepEqual(exports.at(-1).pdfOptions,{accent:'teal',headingFont:'serif',spacing:'comfortable'})
    await generated(() => button('Reset appearance').click(),'compact')
    assert.deepEqual(await values(),defaults)
    if (!guest) {
      // Hold the obsolete request in the browser while a newer selection wins.
      let release
      const pending = new Promise(resolve => { release = resolve })
      await page.route('**'+endpoint,async route => {
        await pending
        await route.abort()
      },{times:1})
      const [obsolete] = await Promise.all([page.waitForRequest(isExport), radio('Compact').press('ArrowLeft')])
      const failed = page.waitForEvent('requestfailed',req => req === obsolete)
      await generated(() => radio('Modern').press('ArrowLeft'),'professional')
      release()
      await failed
      await rendered()
      assert(await radio('Professional').isChecked())
      await generated(() => radio('Professional').press('ArrowLeft'),'classic')
      await generated(() => radio('Classic').press('ArrowLeft'),'compact')
      for (const type of ['offline','quota']) {
        await page.route('**'+endpoint, route => type === 'offline' ? route.abort('internetdisconnected') :
          route.fulfill({status:429,json:{detail:'Too many requests. Retry later.'}}),{times:1})
        await radio('Compact').press('ArrowLeft')
        await button('Retry preview').waitFor()
        assert.equal(await canvas.count(),0,'stale preview visible')
        const retried = await generated(() => button('Retry preview').click(),'modern')
        assert(retried.equals(await save(type+'-recovered.pdf')))
        await generated(() => radio('Modern').press('ArrowRight'),'compact')
      }
      const count = exports.length
      await generated(async () => {
        await radio('Compact').press('ArrowLeft')
        await page.keyboard.press('ArrowLeft')
        await page.keyboard.press('ArrowLeft')
      },'classic')
      assert.equal(exports.length,count+1)
      await generated(() => radio('Classic').press('ArrowRight'),'professional')
      await generated(() => choose('Accent colour','Ink'),'professional')
      await tab('Results')
      await tab('Resume')
      if (!await radio('Professional').isVisible()) await button('Customize').click()
      assert(await radio('Professional').isChecked())
      assert.equal(await combo('Accent colour').innerText(),'Ink')
      assert(text.equals(await save('after.txt','Download text')))
    }
    assert.deepEqual(posts.slice(before),[],'appearance changes triggered unrelated requests')
    await generated(() => choose(guest ? 'Section template' : 'Section order','Engineering'), guest ? 'compact' : 'professional')
    await rendered()
    await save('reordered.pdf')
    assert.equal(exports.at(-1).template,'engineering')
    await button('← Back to Results').click()
    await compare.getByText(/1 accepted edit · Engineering/).waitFor()
    await button(guest ? 'Undo all accepted edits' : 'Undo all accepted changes').click()
    await compare.getByText(/0 accepted edits/).waitFor()
    if (guest) await button('Preview résumé').click()
    else await tab('Resume')
    await rendered()
    await save('undone.pdf')
    assert.equal(exports.at(-1).template,'original')
    await button('Clear session').click()
    await button('Customize').waitFor({state:'hidden'})
    assert.equal(await page.locator('canvas').count(),0)
    assert.deepEqual(errors,[])
    console.log(prefix, 'passed', exports.length, 'export attempts')
  } catch (error) {
    console.log(prefix,errors,posts, exports.map(e => e.pdfStyle),await page.getByRole('alert').allTextContents())
    await page.screenshot({path:prefix+'failure.png'})
    throw error
  }
}

;(async () => {
  const routes = process.argv.slice(3).filter(arg => !arg.startsWith('--'))
  if (!routes.length) routes.push('main','guest')
  for (const [i,route] of routes.entries()) {
    if (i && process.argv.includes('--hosted')) await new Promise(resolve => setTimeout(resolve,61000))
    assert(['main','guest'].includes(route))
    let context
    if (zoom) {
      const ext = fs.mkdtempSync(path.join(dir,'ext-'))
      fs.writeFileSync(path.join(ext,'manifest.json'),JSON.stringify({name:'Tab zoom',version:'1.0',manifest_version:3,background:{service_worker:'worker.js'}}))
      fs.writeFileSync(path.join(ext,'worker.js'),'chrome.runtime.onInstalled.addListener(()=>{})')
      context = await chromium.launchPersistentContext('',{channel:'chromium', executablePath:process.env.CHROMIUM_PATH,
        viewport:null,reducedMotion:'reduce',
        args:['--window-size=1280,900','--disable-extensions-except='+ext,'--load-extension='+ext]})
    } else {
      context = await chromium.launchPersistentContext('',{channel:'chrome',viewport:{width:1440,height:900},reducedMotion:'reduce'})
    }
    try { await journey(context.pages()[0],route==='guest') }
    finally { await context.close() }
  }
})().catch(error => {console.error(error);process.exitCode=1})
