import assert from 'node:assert/strict'
import {homomorphism,pullback} from './applications-ga03.mjs'
import {gluing} from './recollement-ga03.mjs'
import {seq,rows} from './juge-gi03.mjs'

const args={X:['a'],Y:['b'],Z:['p','q'],F:['p']}
rows(pullback({...args,G:['p']}),'Pair',[['a','b']])
rows(pullback({...args,G:['q']}),'Pair',[])
const all={left:null,right:null,polys:[[1]]}
rows(gluing([all]).proof,'Unique',[[]])
rows(gluing([all,{left:0,right:1,polys:[[2]]}]).proof,'Unique',[])

const X=['0','1'],loops=X.map(x=>[x,'l',x]),counts=[]
for(const n of seq(7)){
  const variables=seq(n).map(String)
  const queries=[{variables,atoms:variables.map(x=>[x,'l',x])}]
  const z=homomorphism({X,Y:X,F:X,source:loops,target:loops,queries})
  const p=z.branches[0],ids=p('Preserved').flat()
  const words=ids.map(i=>variables.map(k=>p('Image').find(([h,a])=>i===h&&a===k)[2]).join(''))
  const expected=seq(2**n).map(x=>n?x.toString(2).padStart(n,'0'):'')
  assert.deepEqual(words.sort(),expected)
  counts.push(ids.length)
}
console.log(JSON.stringify({counts,join:true,nonmonotone:true}))
