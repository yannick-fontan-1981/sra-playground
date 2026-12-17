import assert from 'node:assert/strict'
import {windowProof} from './fenetre.mjs'

const sic = process.argv.includes('--sic')
const base = '../../../../../../../src/sic/algebra/'
const {episodes} = sic ? await import(base + 'episodes.ts') : {}
const {temporalFields} = sic ? await import(base + 'context.ts') : {}
const range = n => Array.from({length:n}, (_, i) => i)
const ticks = range(5)
let cases = 0, comparisons = 0, unknown = 0
for (const mask of range(4 ** 4)) {
  const events = []
  for (const at of ticks.slice(1)) {
    const state = (mask >> (2 * (at - 1))) & 3
    if (state) events.push({at, revision: at, value: [undefined, null, false, true][state]})
  }
  const recall = sic && episodes(events.map(({at, value}) => ({
    scope: 'a', source: 's' + at, revision: at, role: 'r', command: 'c',
    before: {}, ...(value === null ? {} : {outcome: value})
  })))
  for (const end of ticks) for (const entry of range(end + 1)) {
    const values = events.filter(e => e.at > entry && e.at <= end).map(e => e.value)
    const full = values.length === end - entry && !values.includes(null)
    const hit = values.includes(true)
    const p = windowProof({ticks, events, entry, end, asOf: end})
    assert.equal(!!p('Accepted').length, full && !hit)
    assert.equal(!!p('Refuted').length, hit)
    assert.equal(!!p('Complete').length, full)
    assert.equal(!!p('Unknown').length, !hit && !full)
    if (sic) {
      const got = temporalFields(recall, {scope: 'a', entry, asOf: end}, {}).values.valueSeen
      assert.equal(got, hit ? true : full ? false : undefined)
      comparisons++
    }
    if (!full && !hit) unknown++
    cases++
  }
}
const sample = {ticks, entry: 0, end: 2, asOf: 2, events: [{at: 1, revision: 1, value: false}]}
const late = {at: 2, revision: 3, value: false}
const delayed = {...sample, events: [late, ...sample.events, late]}
assert(windowProof(delayed)('Unknown').length)
assert(windowProof({...delayed, asOf: 3})('Accepted').length)
assert(windowProof({...sample, events: [...sample.events, {...late, value: true}]})('Unknown').length)
const open = windowProof(sample, {explicitUnknown:false})
for (const predicate of ['Accepted', 'Refuted', 'Complete']) assert.deepEqual(open(predicate), [])
assert(windowProof({...delayed, asOf: 3}, {explicitUnknown:false})('Accepted').length)
assert.throws(() => windowProof({...sample, ticks:[0,2]}), /fenêtre/)
assert.throws(() => windowProof({...sample, events:[{...late, revision:1}]}), /date/)
assert.throws(() => windowProof({...sample, events:[late, {...late, value:true}]}), /contradictoire/)
console.log(JSON.stringify({cases, comparisons, unknown, promotionIntegrale:0}))
