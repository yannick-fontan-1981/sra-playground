import assert from 'node:assert/strict'
import {visibleSources} from './prefixe.mjs'

// Sous Node 24, ajout des deux modes du lecteur TypeScript existant.
const sic = process.argv.includes('--sic')
const base = '../../../../../../../src/sic/algebra/'
const {episodes} = sic ? await import(base + 'episodes.ts') : {}
const times = [0, 2, 5]
const trial = (scope, source, revision) => ({scope, source, revision,
  command: 'c', role: 'r', before: {}, outcome: true})
const project = t => [t.scope, t.source, t.revision]
const pool = ['a', 'b'].flatMap(e => times.map(t => trial(e, 's' + t, t)))
let queries = 0, comparisons = 0
for (let mask = 0; mask < 2 ** pool.length; mask++) {
  const events = pool.filter((_, i) => mask & (1 << i)).reverse()
  if (events.length) events.push(events[0])
  const readers = sic ? ['scan', 'indexed'].map(mode => episodes(events, mode)) : []
  for (const scope of ['a', 'b', 'c']) for (const asOf of times) {
    const q = {scope, asOf}
    const actual = visibleSources(times, events, q).sort()
    const expected = pool.filter((t, i) => (mask & (1 << i)) &&
      t.scope === scope && t.revision <= asOf).map(project).sort()
    assert.deepEqual(actual, expected)
    for (const reader of readers) {
      assert.deepEqual(actual, reader(q).trials.map(project).sort())
      comparisons++
    }
    queries++
  }
}
const q = {scope: 'a', asOf: 2}
const first = trial('a', 'x', 2)
const second = trial('a', 'y', 2)
const later = trial('a', 'z', 5)
assert.deepEqual(visibleSources(times, [first, second, later], q).sort(), [project(first), project(second)])
assert.deepEqual(visibleSources(times, [first], q), visibleSources(times, [later, first], q))
assert.throws(() => visibleSources([2, 0], [], q), /ordonnées/)
assert.throws(() => visibleSources([0, 5], [], q), /requête/)
assert.throws(() => visibleSources([2], [later], q), /événement/)
assert.throws(() => visibleSources(times, [first, {...first, revision: 0}], q), /contradictoire/)
if (sic) {
  const {contrasts} = await import(base + 'contrasts.ts')
  const {temporalFields} = await import(base + 'context.ts')
  const pair = [first, {...second, outcome: false, before: {mode: 1}}]
  assert.deepEqual(contrasts(pair, 'a', 2, 1).pairs[0].missing, ['mode'])
  assert.equal(contrasts(pair, 'a', 2, 0).status, 'incomplete')
  const negative = {...first, outcome: false}
  const seen = events => temporalFields(episodes(events), {...q, entry: 0}, {}).values.valueSeen
  assert.equal(seen([negative]), undefined)
  assert.equal(seen([{...second, revision: 1, outcome: false}, negative]), false)
  assert.equal(seen([first]), true)
}
console.log(JSON.stringify({queries, comparisonsWithSic: comparisons, sic, promotionIntegrale: 0}))
