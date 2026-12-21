import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'
const source = ts.transpileModule(readFileSync('lib/request-errors.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText
const { readJson, requestError } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`)
test('proxy HTML errors do not expose parser errors', async () => {
  await assert.rejects(readJson(new Response('<html>upstream failure</html>', {status:503})), /Service unavailable \(503\)/)
})
test('rate limits communicate Retry-After', async () => {
  await assert.rejects(readJson(new Response('{}', {status:429, headers:{'Retry-After':'12'}})), /in 12 seconds/)
})
test('input review responses retain structured validation data', async () => {
  const body={detail:{code:'review_resume_input'}}
  assert.deepEqual(await readJson(new Response(JSON.stringify(body), {status:422})), body)
})
test('cancellation remains distinguishable from recoverable failures', () => {
  assert.equal(requestError(new DOMException('cancel','AbortError')).name, 'AbortError')
  assert.match(requestError(new DOMException('slow','TimeoutError')).message, /taking too long/)
  assert.match(requestError(new TypeError('Failed to fetch')).message, /Connection interrupted/)
})
