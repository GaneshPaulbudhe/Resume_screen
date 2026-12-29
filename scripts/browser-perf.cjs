// Run with Playwright and installed Chrome against an isolated production build.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const url = new URL(process.argv[2] || 'http://127.0.0.1:3066')
assert(['127.0.0.1', 'localhost'].includes(url.hostname))
const profiles = ['desktop', 'mobile', 'slow']

async function run(browser, profile) {
  const mobile = profile !== 'desktop'
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    isMobile: mobile, hasTouch: mobile
  })
  try {
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', e => errors.push(e.name))
    page.on('response', r => {
      const path = new URL(r.url()).pathname
      if (r.status() >= 400) errors.push(r.status() + ' ' + path)
      const cache = r.headers()['cache-control'] || ''
      if (path.startsWith('/_next/static/') && !cache.includes('immutable')) errors.push('mutable: ' + path)
      if ((path === '/' || path.startsWith('/api/')) && !cache.includes('no-store')) errors.push('cacheable: ' + path)
    })
    if (profile === 'slow') {
      const client = await context.newCDPSession(page)
      await client.send('Network.enable')
      await client.send('Network.emulateNetworkConditions', {
        offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750
      })
      await client.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    }
    await page.addInitScript(() => {
      // Poll the actual button through hydration, without a network interception layer.
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) if (entry.identifier === 'headline') window.headline = entry.startTime
      }).observe({ type: 'element', buffered: true })
      const observer = new MutationObserver(() => {
        const h1 = document.querySelector('.hero-headline')
        if (h1) { h1.setAttribute('elementtiming', 'headline'); observer.disconnect() }
      })
      observer.observe(document, { childList: true, subtree: true })
      const timer = setInterval(() => {
        if (!window.headline) return
        if (document.querySelector('[aria-label="Resume text"]')?.value) {
          window.sampleMs = performance.now()
          clearInterval(timer)
        } else document.querySelector('.hero-secondary')?.click()
      }, 50)
    })
    for (const visit of ['cold', 'warm']) {
      const health = page.waitForResponse(r => new URL(r.url()).pathname === '/health')
      await page.goto(url.href)
      await page.waitForFunction(() => window.sampleMs)
      const response = await health
      await response.finished()
      const timings = await page.evaluate(() => {
        const all = performance.getEntriesByType('resource')
        const assets = all.filter(r => r.name.includes('/_next/static/'))
        const sum = rows => rows.reduce((n, r) => n + r.transferSize, 0)
        return {
          headline: Math.round(window.headline),
          sample: Math.round(window.sampleMs), staticBytes: sum(assets),
          jsBytes: sum(assets.filter(r => r.name.endsWith('.js'))),
          total: sum(all) + sum(performance.getEntriesByType('navigation')),
          overflow: document.documentElement.scrollWidth > innerWidth
        }
      })
      console.log(JSON.stringify({ profile, visit, ...timings, healthCache: response.headers()['cache-control'], errors }))
      assert.deepEqual(errors, [])
      assert(!timings.overflow && timings.headline)
    }
  } finally { await context.close() }
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    console.log(JSON.stringify({ chrome: browser.version() }))
    for (const profile of profiles) {
      for (let i = 0; i < 5; i++) await run(browser, profile)
    }
  } finally { await browser.close() }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
