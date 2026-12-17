import assert from 'node:assert/strict'
import {truth,masks,bits,range,le} from './reductions.mjs'
import {extremes} from './extremes.mjs'

// B15 fournit les 20 tables par composante. Le banc construit leurs
// circuits pour le test. Le juge ne consulte que les tables d'origine.
function circuit(a,b,c){
  const gates=[['Var',0],['Var',1],['Var',2],['Const',0],['Const',1]]
  const add=(op,l,r)=>gates.push([op,l,r])-1
  const outputs=[a,b,c].map(f=>{
    const trueAt=masks.filter(i=>(f>>i)&1)
    const terms=trueAt.filter(i=>!trueAt.some(j=>j!==i&&le(j,i)))
      .map(i=>i?bits(i).reduce((l,r)=>add('And',l,r)):4)
    return terms.length?terms.reduce((l,r)=>add('Or',l,r)):3
  })
  return extremes(gates,outputs)
}
const encode=xs=>xs.reduce((s,x,i)=>s+(x<<i),0)
let checked=0,distinct=0
for(const a of truth)for(const b of truth)for(const c of truth){
  const fixed=masks.filter(i=>i===encode([a,b,c].map(f=>(f>>i)&1)))
  const {least,greatest}=circuit(a,b,c)
  assert.equal(encode(least),fixed.reduce((m,i)=>m&i))
  assert.equal(encode(greatest),fixed.reduce((m,i)=>m|i))
  if(encode(least)!==encode(greatest))distinct++
  checked++
}
assert.equal(checked,8000)

// Une copie par tour impose la borne n, dans chacun des deux sens.
for(const n of [1,2,7,32])for(const v of [0,1]){
  const gates=[['Const',v],...range(n-1).map(i=>['Var',i])]
  const expected=Array(n).fill(v)
  assert.deepEqual(extremes(gates,range(n)),{least:expected,greatest:expected})
}
assert.throws(()=>extremes([['And',0,0]],[0]),/porte/)
assert.throws(()=>extremes([['Not',0]],[0]),/porte/)
assert.throws(()=>extremes([['Var',1]],[0]),/porte/)
assert.throws(()=>extremes([['Const',0]],[1]),/sortie/)
console.log({checked,distinct})
