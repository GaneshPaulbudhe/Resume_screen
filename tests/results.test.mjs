// node --experimental-strip-types --test tests/results.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { priorities, sourceBullet } from '../lib/results.ts'

const source = '- Helped with SQL reporting for 4 internal teams.'
const sql = {skill:'SQL', level:'applied', job_quote:'Use SQL', quote:source}
const lead = {kind:'leadership', requirement:'Lead a team', job_quote:'Lead a team', priority:'required', status:'missing', evidence:[]}
const skill = {kind:'skill', requirement:'Excel', job_quote:'Use Excel', priority:'required', status:'review', evidence:['Excel']}
const rank = (items, skills = [], proposals = []) => priorities({
  qualification_summary:{items}, evidence_summary:{items:skills},
}, 'Use SQL. Use Excel. Lead a team. Use Python.', source, proposals)

test('strong and unrecognized inputs produce no filler', () => {
  assert.deepEqual(rank([{...lead,status:'supported'}],[sql]),[])
  assert.deepEqual(priorities({}, '', '', []),[])
})

test('missing leadership outranks mentions, supported edits and preferences', () => {
  const result = rank([skill,lead,lead,{...skill,priority:'preferred',requirement:'Python',job_quote:'Use Python'}],
    [sql,{skill:'Excel',level:'mentioned'}],[{original:source, proposed:source.replace('Helped with','Supported')}])
  assert.deepEqual(result.map(x=>x.rank),[0,1,2,3])
  assert.equal(result[0].related,source)
  assert.deepEqual(result[0].quotes,[])
})

test('job order breaks ties and alternatives are one requirement', () => {
  const result = rank([{...skill,requirement:'Python',job_quote:'Use Python',alternatives:['R']},skill],
    [{skill:'R',level:'missing'}])
  assert.deepEqual(result.map(x=>x.job),['Use Excel','Use Python'])
})

test('obsolete suggestions and ambiguous passages require manual selection', () => {
  assert.deepEqual(rank([], [sql], [{original:'- Obsolete', proposed:source}]),[])
  assert.equal(sourceBullet('Experience\n'+source,[source]),2)
  assert.equal(sourceBullet(source+'\n'+source,[source]),null)
  assert.equal(sourceBullet(source,['- Obsolete']),null)
})
