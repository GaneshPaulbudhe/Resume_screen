import assert from 'node:assert/strict'
import test from 'node:test'
import { compareWords } from '../lib/word-comparison.mjs'

function check(source, reviewed) {
  const { before, after } = compareWords(source, reviewed)
  const text = parts => parts.map(part => part.text).join('')
  assert.equal(text(before), source)
  assert.equal(text(after), reviewed)
  const unchanged = parts => text(parts.filter(part => !part.changed))
  assert.equal(unchanged(before), unchanged(after))
  return [before, after].map(parts => parts.filter(part => part.changed).map(part => part.text))
}

test('only altered facts are marked across distant changes', () => {
  assert.deepEqual(check('- Helped with SQL for 4 teams.', '- Led SQL for 40 teams.'),
    [['Helped with', '4'], ['Led', '40']])
})

test('deletions, insertions and restored text remain exact', () => {
  assert.deepEqual(check(' SQL', 'SQL'), [[' '], []])
  assert.deepEqual(check('', 'SQL'), [[], ['SQL']])
  assert.deepEqual(check('repeat repeat', 'repeat repeat'), [[], []])
  assert.deepEqual(check('SQL: 41%', 'SQL: 4%'), [['41'], ['4']])
})

test('unicode and pathological lines round-trip', () => {
  check('A résumé for Pune, मुंबई', 'A résumé for Pune, कोची')
  check('A!'.repeat(1000), 'B?'.repeat(1000))
})
