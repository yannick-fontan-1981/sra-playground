import assert from 'node:assert/strict'
import {observable} from './decisions-observables.mjs'
import {range} from './reductions.mjs'
import {words} from '../../passe-3/invention.mjs'

let cases=0,yes=0
const world=range(3),decisions=range(3)
for(const mask of range(64))for(const labels of [[1,2,4],[3,6,5],[1,3,6],[0,7,4]]){
  const table=world.map(s=>[mask>>(2*s)&1,mask>>(2*s+1)&1])
  const valid=labels.map(x=>decisions.map(d=>!!(x&(1<<d))))
  const r=observable(table,valid)
  const possible=words(decisions,4).some(plan=>table.every(([a,b],i)=>valid[i][plan[2*a+b]]))
  assert.equal(r('Possible').length,Number(possible))
  for(const [s,d] of r('Choice'))for(const t of world)
    if(String(table[s])===String(table[t]))assert(valid[t][d])
  cases++
  if(possible)yes++
}
// Chaque paire accepte une décision commune. Le trio n'en accepte aucune.
const cycle=world.map(i=>world.map(j=>i!==j))
assert(observable([[0],[0],[0]],cycle)('Impossible').length)
assert.throws(()=>observable([[0],[null]],cycle.slice(0,2)),/manquante/)
// n tests isolant chacun un monde. Toute partie non vide peut subsister.
const xs=range(12),separate=xs.map(i=>xs.map(j=>i===j))
assert.equal(observable(separate.map(row=>row.map(Number)),separate)('Choice').length,12)
assert.deepEqual([cases,yes],[256,132])
console.log({cases,yes})
