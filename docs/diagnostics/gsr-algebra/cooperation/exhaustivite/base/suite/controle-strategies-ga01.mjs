import assert from 'node:assert/strict'
import {incentives,credit} from './strategies-ga01.mjs'
import {rows,seq} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'

const players=['A','B'],actions=[['x','y'],['x','y']]
let pure=0
for(const m of seq(256)){
  const profiles=seq(4).map(i=>({id:String(i),moves:players.map((_,k)=>actions[k][i>>k&1]),
    pay:players.map((_,k)=>m>>(2*i+k)&1)}))
  const p=incentives({players,actions,profiles}),dev=[],better=[],eq=[],eff=[]
  for(const [i,{id,pay}] of profiles.entries()){
    for(const [k,a] of players.entries()){
      const j=i^(1<<k)
      if(profiles[j].pay[k]>pay[k])dev.push([id,String(j),a])
    }
    for(const j of profiles)if(j.pay.every((x,k)=>x>=pay[k])&&j.pay.some((x,k)=>x>pay[k]))better.push([id,j.id])
    if(!dev.some(([x])=>id===x))eq.push([id])
    if(!better.some(([x])=>id===x))eff.push([id])
  }
  rows(p,'Deviation',dev);rows(p,'Improvement',better)
  rows(p,'Equilibrium',eq);rows(p,'Efficient',eff)
  if(eq.length)pure++
}
assert(pure<256)
assert.throws(()=>incentives({players,actions,profiles:[]}),/incomplète/)
const both=[['a'],[],[],['b']],options=[{id:'ab',trace:both},{id:'a',trace:[['a']]},{id:'zero',trace:[]}]
const learn=episodes=>credit({features:['a','b'],episodes,options})
const first={trace:both,reward:3}
const partial=learn([first])
rows(partial.proof,'Identified',[])
rows(partial.proof,'Robust',[])
rows(partial.proof,'Superior',[['ab','zero']])
assert.equal(partial.proof('Ambiguous').length,4)
let fits=0
for(const a of [-1,0,1,3,4]){
  const r=learn([first,{trace:[['a'],[],['a']],reward:2*a}])
  rows(r.proof,'Identified',[['a'],['b']])
  rows(r.proof,'Robust',options.filter((_,i)=>[3,a,0][i]===Math.max(a,3)).map(x=>[x.id]))
  ratio(r.fit.particular[0],a,1);ratio(r.fit.particular[1],3-a,1)
  fits++
}
const half=learn([first,{trace:[['b'],['b']],reward:1}])
ratio(half.fit.particular[0],5,2)
assert.equal(learn([first,{trace:both,reward:4}]).status,'inconsistent')
rows(learn([]).proof,'Robust',[])
console.log(JSON.stringify({games:256,pure,fits,ambiguous:4}))
