// Reconstructed offline example. Providers return JSON strings.
const schema = require('./schema.json')

function parse(raw) {
  const data = JSON.parse(raw)
  if (!data || Array.isArray(data) || typeof data !== 'object' ||
      Object.keys(data).length !== schema.required.length) throw Error('shape')
  for (const key of schema.required) {
    const rule = schema.properties[key]
    const value = data[key]
    if (rule.enum ? !rule.enum.includes(value) :
        typeof value !== rule.type || (rule.pattern && !new RegExp(rule.pattern).test(value))) {
      throw Error(key)
    }
  }
  return data
}

function plan(input, primary) {
  const failure = { review: true, error: 'invalid input' }
  if (typeof input?.message !== 'string' || !input.message.trim()) return failure
  if (typeof input.replied !== 'boolean') return failure
  let raw
  try {
    raw = primary(input.message)
  } catch {
    return { review: true, error: 'provider unavailable' }
  }
  let result
  try {
    result = parse(raw)
  } catch {
    return { review: true, error: 'invalid classification' }
  }
  const route = { A: 'sales', B: 'qualify', C: 'close' }[result.tier]
  return {
    row: { ...result, status: route },
    initialReply: { A: 'invite', B: 'clarify', C: 'decline' }[result.tier],
    followUp: !input.replied && result.tier !== 'C'
  }
}

module.exports = plan
if (require.main === module) {
  for (const { model, ...input } of require('./examples.json')) {
    console.log(plan(input, () => JSON.stringify(model)))
  }
}
