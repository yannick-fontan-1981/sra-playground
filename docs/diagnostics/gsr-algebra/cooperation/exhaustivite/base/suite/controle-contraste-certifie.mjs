import assert from 'node:assert/strict'
import {contrastProof} from './contraste-certifie.mjs'

const sic = process.argv.includes('--sic')
const {contrasts} = sic ? await import('../../../../../../../src/sic/algebra/contrasts.ts') : {}
const base = {revisions:[0,1,2], asOf:2, domain:[0,1], factors:['x','z'], target:'x'}
function trial(revision, x, z, outcome) {
  const before = {}
  if (x !== undefined) before.x = x
  if (z !== undefined) before.z = z
  return {scope:'a', source:'s'+revision, command:'c', role:'r', revision, before, outcome}
}

let cases = 0, comparisons = 0, unknown = 0, accepted = 0, bothMissing = 0
const states = [undefined, 0, 1]
for (let mask = 0; mask < 3 ** 6; mask++) {
  const [a,b,c,d,e,f] = Array.from({length:6}, (_, i) => states[Math.floor(mask / 3 ** i) % 3])
  const left = trial(1,a,b,c), right = trial(2,d,e,f)
  const p = contrastProof({...base,left,right})
  const observed = (x,y) => x !== undefined && y !== undefined
  const factors = observed(a,d) && observed(b,e)
  const isolated = factors && a !== d && b === e
  const yes = isolated && observed(c,f) && c !== f
  const no = (observed(a,d) && a === d) || (observed(b,e) && b !== e) || (observed(c,f) && c === f)
  assert.equal(!!p('FactorsRead').length, factors)
  assert.equal(!!p('Isolated').length, isolated)
  assert.equal(!!p('Complete').length, factors && observed(c,f))
  assert.equal(!!p('Accepted').length, yes)
  assert.equal(!!p('Refuted').length, no)
  assert.equal(!!p('Unknown').length, !yes && !no)
  if (yes) accepted++
  if (!yes && !no) unknown++
  if (sic && observed(c,f) && c !== f) {
    const result = contrasts([left,right], 'a', 2, 1)
    assert.equal(result.status,'complete')
    const [pair] = result.pairs
    const changed = pair.changes.map(change => change.key)
    const schemaVisible = base.factors.every(k => Object.hasOwn(left.before,k) || Object.hasOwn(right.before,k))
    if (schemaVisible) {
      assert.equal(!!p('Accepted').length,
        !pair.missing.length && changed.length === 1 && changed[0] === base.target)
      comparisons++
    } else if (observed(a,d) && a !== d) {
      // Les deux essais omettent z. La comparaison locale ne peut le nommer.
      assert.deepEqual(pair.missing, [])
      assert(p('Unknown').length)
      bothMissing++
    }
  }
  cases++
}
const left = trial(1,0,1,0), right = trial(2,1,1,1)
const spec = {...base,left,right}
assert(contrastProof({...spec,asOf:1})('Unknown').length)
assert(contrastProof({...spec,factors:['z','x']}, {explicitUnknown:false})('Accepted').length)
assert(contrastProof({...spec,domain:[1,'other',0]})('Accepted').length)
assert(contrastProof({...spec,left:trial(1,0,1,undefined)})('Isolated').length)
assert(contrastProof({...spec,right:trial(2,1,0,undefined)})('Refuted').length)
for (const change of [{source:'s1'},{scope:'b'},{command:'p'},{role:'t'},{before:{u:1}},{outcome:3}])
  assert.throws(() => contrastProof({...spec,right:{...right,...change}}))
assert.throws(() => contrastProof({...spec,target:'u'}), /facteurs/)
assert.throws(() => contrastProof({...spec,domain:[0,1,1]}), /domaine/)
console.log(JSON.stringify({cases, accepted, unknown, comparisons, bothMissing, promotionIntegrale:0}))
