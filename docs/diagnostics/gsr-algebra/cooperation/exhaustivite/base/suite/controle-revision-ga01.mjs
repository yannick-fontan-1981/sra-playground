import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {merge,revise} from './revision-ga01.mjs'

const variables=['p','q'],worlds=seq(4),bit=(w,i)=>w>>i&1
const models=a=>worlds.filter(w=>a>>w&1)
const theory=a=>worlds.filter(w=>!(a>>w&1)).map(w=>variables.map((x,i)=>[x,1-bit(w,i)]))
const distance=(a,w)=>Math.min(...models(a).map(u=>bit(w^u,0)+bit(w^u,1)))
let fusions=0
for(const a of seq(16))for(const b of seq(16)){
  const hard=(a+b)%2?15:10
  const sources=[{id:'a',clauses:theory(a)},{id:'b',clauses:theory(b)}]
  const p=merge({variables,sources,hard:theory(hard)}).proof
  const score=w=>distance(a,w)+distance(b,w),ws=a&&b?models(hard):[]
  rows(p,'Score',ws.map(w=>[w,score(w)]))
  rows(p,'Optimal',ws.filter(w=>score(w)===Math.min(...ws.map(score))).map(w=>[w]))
  rows(p,'BadSource',a&&b?[]:[[]])
  fusions++
}
const p=[[['p',1]]],n=[[['p',0]]],sources=[{id:'x',clauses:p},{id:'y',clauses:n}]
for(const order of [sources,sources.slice().reverse()]){
  const test=hard=>merge({variables:['p'],sources:order,hard}).proof
  rows(test([]),'Optimal',[[0],[1]])
  rows(test(p),'Optimal',[[1]])
  rows(test([[]]),'EmptyTarget',[[]])
}
const versions=[{id:'base',clauses:theory(1),evidence:'a'},
  {id:'step',parent:'base',clauses:theory(14),evidence:'b'},
  {id:'last',parent:'step',clauses:theory(8),evidence:'c'},
  {id:'side',parent:'base',clauses:[],evidence:'d'},
  {id:'fail',parent:'step',clauses:[[]],evidence:'e'}]
const spec={variables,versions,head:'last'}
for(const mask of seq(8)){
  const withdraw=['a','b','c'].filter((_,i)=>bit(mask,i))
  const {proof,snapshots}=revise({...spec,withdraw})
  rows(proof,'Current',mask&1?[]:mask&2?[['base',0]]:mask&4?[['step',1],['step',2]]:[['last',3]])
  assert.deepEqual(snapshots.get('last'),[3])
}
rows(revise({...spec,head:'fail'}).proof,'Active',[['step']])
assert.equal(revise(spec,1).status,'interrupted')
console.log(JSON.stringify({fusions,withdrawals:8}))
