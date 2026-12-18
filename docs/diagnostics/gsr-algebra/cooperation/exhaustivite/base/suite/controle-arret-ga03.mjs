import assert from 'node:assert/strict'
import {optional} from './arret-ga03.mjs'
import {seq,rows} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'
const walk=steps=>{
  const observations=[0,...steps],values=[0]
  for(const step of steps)values.push(values.at(-1)+step)
  return {observations,values,stop:steps.length}
}
const fair=seq(16).map(m=>walk(seq(4).map(i=>m>>i&1?1:-1)))
const first=p=>({...p,stop:p.observations.indexOf(1)<0?p.stop:p.observations.indexOf(1)})
const last=p=>({...p,stop:Math.max(0,p.observations.lastIndexOf(1))})
const a=optional(fair.map(first)),b=optional(fair.map(last))
rows(a.proof,'Justified',[[]]);rows(b.proof,'Justified',[]);rows(b.proof,'Martingale',[[]])
ratio(a.initial,0,1);ratio(a.stopped,0,1)
ratio(b.stopped,fair.map(last).reduce((s,p)=>s+p.values[p.stop],0),16)
assert(b.info('Future').length>0)
const prefix=[1,...Array(8).fill(-1)]
const two=[walk([...prefix,1]),walk([...prefix,-1])]
rows(optional(two.map(first)).info,'Stopping',[[]])
assert(optional(two.map(last)).info('Future').some(([, ,t])=>t===1))
const toss=[walk([-1]),walk([1])]
for(const i of [0,1])for(const j of [0,1]){
  const z=optional([{...toss[0],stop:i},{...toss[1],stop:j}])
  rows(z.proof,'Justified',i===j?[[]]:[])
  ratio(z.stopped,j-i,2)
}
const drift=optional([{...toss[0],weight:3},toss[1]])
assert(drift.proof('Drift').length);ratio(drift.stopped,-1,2)
const hidden=optional(toss.map(p=>({...p,observations:[0,0]})))
assert(hidden.proof('NotAdapted').length)
const unbounded=optional([{...toss[0],stop:null},toss[1]])
assert.equal(unbounded.stopped,undefined);rows(unbounded.proof,'Justified',[])
assert.throws(()=>optional([{...toss[0],weight:0}]))
assert.throws(()=>optional([{...toss[0],stop:2}]))
console.log(JSON.stringify({fairPaths:fair.length,decisions:4,tenStepWitness:2}))
