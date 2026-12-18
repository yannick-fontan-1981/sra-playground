import assert from 'node:assert/strict'
import {robust,recover,recallRisk} from './incertitude-ga02.mjs'
import {ratio} from './juge-ga01.mjs'
import {history,seq,rows} from './juge-gi03.mjs'
import {memory} from './juge-gi06.mjs'

const scenarios=['w','l']
for(const m of seq(16)){
  const losses=['a','b'].map((x,i)=>[x,[m>>(2*i)&1,m>>(2*i+1)&1]])
  const r=robust({scenarios,losses})
  const worst=losses.map(([,v])=>Math.max(...v))
  rows(r.decision.proof,'Optimal',losses.filter((_,i)=>worst[i]===Math.min(...worst)).map(([x])=>[x]))
  for(const [i,{bounds}] of r.ranges.entries()){
    ratio(bounds[0],Math.min(...losses[i][1]),1);ratio(bounds[1],worst[i],1)
  }
}
const losses=[['x',[-1,3]],['y',[2,2]]]
const mixed=robust({scenarios,losses,laws:[[3,1],[1,3]]})
rows(mixed.decision.proof,'Optimal',[['x'],['y']])
assert.deepEqual(mixed.ranges[0].high,[1])
assert.throws(()=>robust({scenarios,losses,laws:[[0,0]]}),/domaine/)
const example=recover([...seq(50).map(()=>[1,1,1]),...seq(50).map(()=>[1,0,1])])
ratio(example.bounds[0],1,2);ratio(example.bounds[1],1,1)
for(const m of seq(16)){
  const cells=seq(4).map(i=>[i,-i,-i+(m>>i&1)])
  const r=recover(cells)
  const values=seq(16).map(mask=>cells.reduce((s,v,i)=>s+v[0]*v[1+(mask>>i&1)],0))
  ratio(r.bounds[0],Math.min(...values),6);ratio(r.bounds[1],Math.max(...values),6)
  assert.equal(r.identified,new Set(values).size===1)
}
assert.throws(()=>recover([[1,2,1]]),/domaine/)
const cohort=seq(8).map(i=>'e'+i),separate=cohort.flatMap((x,i)=>cohort.slice(0,i).map(y=>[x,y]))
const spec={target:'new',cohort,separate,question:'transfer',commonBernoulli:true,
  epsilon:['1','100'],alpha:['1','10'],threshold:['1','10']}
function evaluate(n,change={},alter=()=>{}){
  const records=cohort.map((x,i)=>{
    const e=memory(x,{tables:{Outcome:[[+(i<n)]]}})
    e.artifact.claims=['transfer']
    return e
  })
  alter(records[0])
  return recallRisk(history(records),{...spec,...change})
}
for(const n of seq(9)){
  const r=evaluate(n)
  assert.equal(r.status,n>=6?'accept':n<2?'reject':'abstain')
  ratio(r.errorBound,1,2);ratio(r.rate,n,8)
  ratio(r.lower,Math.max(0,n-2),8);ratio(r.upper,Math.min(n+2,8),8)
}
for(const change of [{alpha:['1','10100']},{separate:separate.slice(1)},{commonBernoulli:false},
  {withdraw:['e0']},{cohort:[]},{question:'other'}])assert.equal(evaluate(8,change).status,'abstain')
for(const alter of [e=>e.artifact.game='new',e=>e.artifact.need=[['x','y']],
  e=>e.tables.Outcome=[],e=>Object.assign(e.artifact,{raw:false,uses:['e1']})])
  assert.equal(evaluate(8,{},alter).status,'abstain')
console.log(JSON.stringify({decisions:16,tables:16,recalls:9,abstentions:10}))
