const test = require('node:test')
const assert = require('node:assert/strict')
const plan = require('./demo')
const examples = require('./examples.json')
const [first, second] = examples
const run = (item, patch = {}) => plan(item, () => JSON.stringify({ ...item.model, ...patch }))
const down = () => { throw Error('private upstream detail') }

test('blank intake stops before classification', () => {
  assert.equal(plan({ ...first, message: ' ' }, down).error, 'invalid input')
})
test('reject malformed, incomplete and unexpected output', () => {
  for (const raw of ['{', '{}', 'null', JSON.stringify({ ...first.model, extra: true })]) {
    assert.equal(plan(first, () => raw).error, 'invalid classification')
  }
  assert.equal(run(first, { tier: 'D' }).error, 'invalid classification')
})
test('map all tiers to CRM status and reply intent', () => {
  const rows = examples.map(item => run(item))
  assert.deepEqual(rows.map(r => r.row.status), ['sales', 'qualify', 'close'])
  assert.deepEqual(rows.map(r => r.initialReply), ['invite', 'clarify', 'decline'])
})
test('suppress follow-up for replies and closed leads', () => {
  assert.deepEqual(examples.map(item => run(item).followUp), [true, false, false])
  assert.equal(run({ ...second, replied: false }).followUp, true)
  assert.equal(run({ ...first, replied: undefined }).error, 'invalid input')
})
test('provider failure produces no outreach', () => {
  assert.deepEqual(plan(first, down), { review: true, error: 'provider unavailable' })
})
