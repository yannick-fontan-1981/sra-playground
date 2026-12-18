import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {ratio,bin} from './juge-ga01.mjs'
import {uniform,events,independent} from './evenements-ga01.mjs'

const rules=[['left','g',['a','b']],['right','g',['a','c']],['loop','g',['g']]]
const t={facts:['a','b','c','g'],goal:'g',rules}
let laws=0
for(const a of seq(3))for(const b of seq(3))for(const c of seq(3)){
  const m=independent(t,[a,b,c].map((v,i)=>[t.facts[i],bin(2-v),bin(v)]))
  ratio(m.probability[0],a*(2*b+2*c-b*c),8)
  rows(m.proof,'Necessary',[])
  if(a===1&&b===1&&c===1)ratio(m.probability[0],3,8)
  laws++
}
assert.equal(independent(t,t.facts.slice(0,3).map(x=>[x,'1','1']),7).status,'interrupted')
const coupled=events(t,[['none','1',[]],['both','1',['a','b','c']]])
ratio(coupled.probability[0],1,2)
const none=events(t,[['none','0',[]]])
rows(none.proof,'NoMass',[[]]);assert.deepEqual(none.probability,[])
const atom={facts:['x'],goal:'x',rules:[]}
const gap=uniform(atom,{grid:2,intervals:[['x',0,1,true,false],['x',1,2,false,true]]})
rows(gap.proof,'AlmostSure',[[]]);rows(gap.proof,'Necessary',[]);rows(gap.proof,'NullCounter',[['Point1']])
const point=uniform(atom,{grid:2,intervals:[['x',1,1,true,true]]})
rows(point.proof,'Possible',[[]]);ratio(point.probability[0],0,1)
let intervals=0
for(const a of seq(4))for(const b of seq(4))if(a<=b)for(const mask of seq(4)){
  const left=!!(mask&1),right=!!(mask&2)
  const u=uniform(atom,{grid:3,intervals:[['x',a,b,left,right]]})
  ratio(u.probability[0],b-a,3)
  rows(u.proof,'AlmostSure',a===0&&b===3?[[]]:[])
  rows(u.proof,'Necessary',a===0&&b===3&&left&&right?[[]]:[])
  rows(u.proof,'Possible',a!==b||left&&right?[[]]:[])
  intervals++
}
console.log(JSON.stringify({laws,intervals,shared:'3/8',nullPoint:'1/2'}))
