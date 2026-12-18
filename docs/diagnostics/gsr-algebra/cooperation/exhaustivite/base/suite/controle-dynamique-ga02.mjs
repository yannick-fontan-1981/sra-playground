import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'
import {autonomous,relaxation} from './dynamique-ga02.mjs'

const states=['a','b','c']
let runs=0
for(const n of seq(27))for(const start of states){
  const next=states.map((_,i)=>states[Math.floor(n/3**i)%3])
  const values=[[0,7],[1,7],[1,7]]
  const p=autonomous({states,start,next,fields:['light','same'],values})
  const history=[]
  let v=start
  while(!history.includes(v)){history.push(v);v=next[states.indexOf(v)]}
  const i=history.indexOf(v),cycle=history.slice(i)
  rows(p,'Period',[[cycle.length]])
  rows(p,'Prefix',history.slice(0,i).map((x,k)=>[k,x]))
  rows(p,'Phase',cycle.map((x,k)=>[k,x]))
  rows(p,'Limit',cycle.map(x=>[x]))
  rows(p,'Fixed',cycle.length===1?[[v]]:[])
  const lamps=cycle.map(x=>values[states.indexOf(x)][0])
  rows(p,'Stable',[['same',7],...(new Set(lamps).size===1?[['light',lamps[0]]]:[])])
  runs++
}
const read=([n,d])=>parseInt(n,2)/parseInt(d,2)
let laws=0
for(const amplitude of [-2,0,1])for(const law of ['exp','ramp'])for(const epsilon of [0.5,3]){
  const r=relaxation({limit:1,amplitude,law,rate:2,epsilon:epsilon===3?3:['1','10']})
  const a=Math.abs(amplitude)
  assert.equal(r.attained,law==='ramp'||a===0)
  if(r.attained)ratio(r.first,+(a!==0),2)
  const t=r.threshold.logOf?Math.log(read(r.threshold.logOf))*read(r.threshold.multiplier):read(r.threshold)
  const gap=x=>a*(law==='exp'?Math.exp(-2*x):Math.max(1-2*x,0))
  assert(gap(t)<=epsilon+1e-12&&gap(read(r.guaranteed))<=epsilon+1e-12)
  if(t>0)assert(gap(t/2)>epsilon)
  laws++
}
assert.throws(()=>relaxation({limit:1,amplitude:-1,law:'exp',rate:0,epsilon:1}),/domaine/)
console.log(JSON.stringify({runs,laws}))
