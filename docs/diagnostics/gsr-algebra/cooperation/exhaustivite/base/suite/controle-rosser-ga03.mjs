import assert from 'node:assert/strict'
import {rosser,robinson} from './rosser-ga03.mjs'
import {machine} from './piles.mjs'
import {rows} from './juge-gi03.mjs'

const Q=robinson(),question=['=','0','0']
const spec={axioms:Q,calculus:'classical-first-order-equality',question}
const base=rosser(spec)
rows(base.proof,'Incomplete',[[]])
assert.equal(base.particular,'undetermined')
for(let i=0;i<7;i++){
  const {proof}=rosser({...spec,axioms:Q.filter((_,k)=>k!==i)})
  rows(proof,'Missing',[[i+1]]);rows(proof,'Incomplete',[])
}
const extension=machine('01',['a'],'a',()=>['non','','',''])
const stronger={...spec,axioms:[...Q,question]}
rows(rosser(stronger).proof,'Incomplete',[])
rows(rosser({...stronger,assumeConsistency:true}).proof,'Conditional',[[]])
rows(rosser({...spec,extension,assumeConsistency:true}).proof,'Conditional',[[]])
for(const change of [{extension:'unknown'},{extension:()=>true},{calculus:'finite'},
  {axioms:[...Q,['not',Q[2]]]}, {extension,assumeConsistency:false}]){
  const {proof}=rosser({...spec,assumeConsistency:true,...change})
  rows(proof,'Incomplete',[]);rows(proof,'Conditional',[])
}
assert.throws(()=>rosser({...spec,axioms:[...Q,['unknown','x']]}))
console.log(JSON.stringify({axioms:Q.length,removed:Q.length,conditional:2,refusals:5}))
