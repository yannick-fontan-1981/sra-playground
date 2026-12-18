import assert from 'node:assert/strict'
import {reconfigure,replicas} from './repliques-ga03.mjs'
import {seq,rows} from './juge-gi03.mjs'

const counts=[]
for(const n of [1,3,5,7]){
  const old=seq(n).map(String),next=['0']
  const commits=[{id:'w',acks:old}]
  const z=reconfigure({old,next,commits,fenced:old,installed:[['0','w']]})
  assert.equal(z.a('Major').length,2**(n-1))
  assert.equal(z.proof('Switch').length,2**(n-1))
  const shared=z.proof('Common')
  for(const [i] of z.a('Major')){
    assert.equal(shared.some(([x,,v])=>x===i&&v==='0'),z.a('Member').some(([x,v])=>x===i&&v==='0'))
  }
  counts.push(z.proof('Switch').length)
}
const states=['0','1'],merge=states.flatMap(x=>states.map(y=>[x,y,x==='1'?x:y]))
const base={states,merge,updates:[['0','1']]}
rows(replicas(base),'Conditional',[[]])
rows(replicas({...base,updates:[...base.updates,['1','0']]}),'Conditional',[])
console.log(JSON.stringify({counts,intersection:true,decrease:true}))
