import assert from 'node:assert/strict'
import {calibrate} from './fiabilite.mjs'
import {range} from './reductions.mjs'

export function experiment(replays,swap=false){
  const Item=[],Edge=[],Closed=[],Prediction=[],Outcome=[]
  for(const i of range(8))Outcome.push(['lot'+i,i%2?'noir':'blanc'])
  for(const [c,k] of [6,4,2,0,8,null].entries()){
    Closed.push([c])
    if(k===null)continue
    let prev
    for(const [i,[t,answer]] of Outcome.entries()){
      const correct=i<k
      const guess=correct?answer:answer==='noir'?'blanc':'noir'
      const times=(c===1&&correct)||(c===2&&!correct)?replays:1
      for(const r of range(times)){
        const e=t+'/'+r
        Item.push([c,e])
        if(prev)Edge.push([c,prev,e])
        Prediction.push([c,e,t,guess])
        prev=e
      }
    }
  }
  if(swap){Prediction.reverse();Edge.reverse();Item.reverse()}
  return {Item,Edge,Closed,Prediction,Outcome}
}
const pairs=range(6).flatMap(i=>range(6).map(j=>[i,j]))
let checked=0
for(const r of [1,2,3,4]){
  const data=experiment(r,r%2===0)
  const {weights,choices}=calibrate(data,pairs)
  const rows=[6,4,2,0,8,null].map((k,i)=>k===null?[0,0,0,0]:
    [k,8,i===1?k*r:k,i===1?4*r+4:i===2?6*r+2:8])
  for(const [i,row] of rows.entries())
    assert.deepEqual(['seen','sources','hits','events'].map(key=>weights.get(i)[key]),row.map(x=>x.toString(2)))
  for(const [q,[i,j]] of pairs.entries())for(const [p,key] of ['trial','message'].entries()){
    const [a,b]=rows[i].slice(p*2),[c,d]=rows[j].slice(p*2)
    assert.equal(choices[q][key],!b||!d?'Undefined':a*d<b*c?'LT':a*d>b*c?'GT':'EQ')
    checked++
  }
  if(r===4)assert.deepEqual(choices[1],{trial:'GT',message:'LT'})
}
const ambiguous=experiment(1)
ambiguous.Prediction.push([0,'lot0/0','inconnu','noir'])
assert.throws(()=>calibrate(ambiguous,[[0,1]]),/incompatibles/)
const broken=experiment(1)
broken.Outcome.pop()
assert.throws(()=>calibrate(broken,[[0,1]]),/incomplète/)
broken.Outcome.push(['lot0','noir'])
assert.throws(()=>calibrate(broken,[[0,1]]),/incompatibles/)
console.log({checked})
