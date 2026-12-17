import assert from 'node:assert/strict'
import {receptionProof} from './receptions.mjs'

// Oracle direct par tables de réception. Pas de règle de parcours.
let cases = 0, earlyMarkers = 0, unknown = 0, partialHits = 0
function check(spec) {
  const {sources, markers, packets, asOf} = spec
  const visible = packets.filter(p => p.revision <= asOf)
  const full = sources.every(s => {
    const seal = markers.find(m => m.source === s && m.revision <= asOf)
    if (!seal) return false
    const received = new Set(visible.filter(p => p.source === s && p.value !== null).map(p => p.seq))
    return received.size === seal.last
  })
  const hit = visible.some(p => p.value === true)
  if (hit && !full) partialHits++
  if (!full && !hit) unknown++
  if (!full && sources.every(s => markers.some(m => m.source === s && m.revision <= asOf))) earlyMarkers++
  const p = receptionProof(spec)
  assert.equal(!!p('Complete').length, full)
  assert.equal(!!p('Accepted').length, full && !hit)
  assert.equal(!!p('Refuted').length, hit)
  assert.equal(!!p('Unknown').length, !full && !hit)
  cases++
}
const base = {sources:['a','b'], revisions:[0,1,2], positions:[0,1,2], asOf:1}
for (let mask = 0; mask < 256; mask++) for (let seals = 0; seals < 4; seals++) {
  const markers = [], packets = []
  base.sources.forEach((source, k) => {
    if (seals & (1 << k)) markers.push({source, revision:1, last:2})
    for (const seq of [1, 2]) {
      const state = (mask >> (2 * (2 * k + seq - 1))) & 3
      if (state) packets.push({source, seq, revision:1, value:[undefined, null, false, true][state]})
    }
  })
  check({...base, packets:packets.reverse(), markers})
}
const a = {source:'a', revision:1, last:0}, b = {source:'b', revision:1, last:2}
const first = {source:'b', seq:1, revision:2, value:false}
const second = {...first, seq:2, revision:1}
const late = {...base, markers:[a,b], packets:[second, first, second]}
check({...base, sources:[], markers:[], packets:[]})
check(late)
check({...late, asOf:2})
check({...late, packets:[second, {...first, value:true}]})
check({...late, asOf:2, packets:[second, {...first, value:true}]})
check({...late, markers:[a, {...b, revision:2}], packets:[second, {...first, revision:1}]})
assert(receptionProof(late)('Unknown').length)
assert(receptionProof({...late, asOf:2}, {explicitUnknown:false})('Accepted').length)
assert.throws(() => receptionProof({...late, markers:[a, b, {...b, last:1}]}), /incompatibles/)
assert.throws(() => receptionProof({...late, markers:[a, {...b, last:1}]}), /séquence/)
assert.throws(() => receptionProof({...late, sources:['a']}), /hors domaine/)
assert.throws(() => receptionProof({...late, packets:[first, {...first, value:true}]}), /contradictoire/)
assert.throws(() => receptionProof({...late, sources:['a','a']}), /source invalide/)
console.log(JSON.stringify({cases, earlyMarkers, partialHits, unknown, promotionIntegrale:0}))
