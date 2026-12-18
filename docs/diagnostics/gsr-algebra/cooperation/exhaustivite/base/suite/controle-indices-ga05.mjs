import assert from 'node:assert/strict'
import {seq,rows,event,history} from './juge-gi03.mjs'
import {legend,compare,roles} from './indices-ga05.mjs'

const signs=['a','b'],objects=['a','b'],domain='game'
let cases=0,consistent=0,forced=0
for(const code of seq(81))for(const injective of [false,true]){
  const pairs=signs.flatMap(s=>objects.map(x=>[s,x]))
  const obs=pairs.flatMap(([s,x],i)=>{
    const k=Math.floor(code/3**i)%3
    return k?[[domain,s,x,k-1]]:[]
  })
  const p=legend(history([event('obs',{Sample:[...obs,['other','a','a',0],['other','a','a',1]]})]),
    {domain,signs,objects,injective}).proof
  const valid=pairs.filter(([a,b])=>(!injective||a!==b)&&obs.every(([,s,x,v])=>Number(({a,b})[s]===x)===v))
  const required=pairs.filter(([s,x])=>valid.length&&valid.every(row=>row[signs.indexOf(s)]===x))
  rows(p,'Forced',required)
  rows(p,'Refuted',pairs.filter(([s,x])=>valid.length&&valid.every(row=>row[signs.indexOf(s)]!==x)))
  rows(p,'Ambiguous',pairs.filter(([s])=>new Set(valid.map(row=>row[signs.indexOf(s)])).size>1))
  rows(p,'Inconsistent',valid.length?[]:[[]])
  cases++;consistent+=+!!valid.length;forced+=required.length
}
rows(legend(history([]),{domain,signs,objects:[]}).proof,'Inconsistent',[[]])
assert.equal(legend(history([]),{domain,signs,objects},2).status,'interrupted')
const records=[event('legend',{Fact:[['p','type',1]]}),event('scene',{Fact:[['p','type',0]]},{revision:3})]
rows(compare(history(records),'legend','scene'),'Conflict',[['legend','scene','p','type',1,0]])
rows(compare(history(records,{asOf:2}),'legend','scene'),'Unknown',[['legend','scene']])
const trials=[]
for(const [id,u,w] of [['counter',1,0],['wall',0,0],['key',1,1],['mixed',1,0],['unknown',1,1]]){
  trials.push([id,'a',0,0,0,0],[id,id==='unknown'?'b':'a',1,1,u,w])
}
trials.push(['mixed','a',2,2,1,1])
const p=roles(history(trials.map((r,i)=>event(String(i),{Trial:[r]}))))
for(const [k,x] of [['OnlyActive','key'],['OnlyInterface','counter'],['OnlyDecor','wall'],['Mixed','mixed'],['Unknown','unknown']])
  rows(p,k,[[x]])
console.log(JSON.stringify({cases,consistent,forced,roles:5}))
