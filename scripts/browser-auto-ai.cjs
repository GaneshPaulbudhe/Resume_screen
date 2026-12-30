// Localhost-only smoke test. Requires the fictional demo and a hosted consent flow.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.CAREERLENS_TEST_PORT==='3018'?'http://127.0.0.1:3018':'http://127.0.0.1:3010'
async function run() {
 const browser=await chromium.launch({channel:'chrome'})
 try {
 const guest=process.argv.includes('--guest'), edited=process.argv.includes('--edited')
 const page=await browser.newPage({viewport:{width:guest?390:1360,height:850},reducedMotion:'reduce'})
 const calls=[],providers=[],errors=[],responses=[]
 page.setDefaultTimeout(16000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',req=>{
  const path=new URL(req.url()).pathname
  if(['/api/workspace/ai-demo','/api/workspace/review','/api/rewrite-proposals'].includes(path)){
   calls.push(path)
   if (path.endsWith('ai-demo')) assert.deepEqual(req.postDataJSON(),{operation:calls.length===1?'review':'rewrite'})
  }
 })
 page.on('response',async res=>{
   if (/\/api\/(workspace\/review|rewrite-proposals)$/.test(res.url())) responses.push(res.status())
   if(res.url().endsWith('workspace/ai-demo')) {
     const data=await res.json()
     providers.push(data.provider)
     console.log(res.status(),data.provider,data.fallback_reason)
   }
 })
 const btn=name=>page.getByRole('button',{name,exact:true})
 await page.goto(url+(guest?'/guest':'/'))
 await btn(guest?'Try the SQL example':'Explore a sample').click()
 if(edited){
   const field=page.locator(guest?'#resume':'textarea[aria-label="Resume text"]')
   await field.fill(await field.inputValue()+'\nFictional private marker')
 }
 await btn(guest?'Analyze and review evidence':'Analyze Resume').click()
 const dialog=page.getByRole('dialog')
 await dialog.waitFor()
 for(const box of await dialog.getByRole('checkbox').all())await box.check()
 await btn('Continue to analysis').click()
 await btn('Continue with AI').waitFor()
 await dialog.locator('summary').click()
 assert.equal(calls.length,0)
 assert.equal(await dialog.getByText('Review the fictional sample?').count(),edited?0:1)
 assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1))
 await btn('Continue with AI').click()
 if(edited) {
   await page.waitForResponse(r=>r.url().endsWith('/api/rewrite-proposals'),{timeout:630000})
   assert.deepEqual(responses,[200,200])
   assert.deepEqual(calls,['/api/workspace/review','/api/rewrite-proposals'])
 } else {
   await page.getByRole('status').filter({hasText:'Wording ·'}).first().waitFor({timeout:630000})
   assert.deepEqual(calls,['/api/workspace/ai-demo','/api/workspace/ai-demo'])
   assert.equal(providers.length,2)
   if(process.env.EXPECT_PROVIDER)assert.deepEqual(providers,[process.env.EXPECT_PROVIDER,process.env.EXPECT_PROVIDER])
 }
 assert.deepEqual(errors,[])
 assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1))
 console.log('Passed',guest?'guest':'main',edited?'edited':'fixture',calls)
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
