import assert from 'node:assert/strict'
import {protocol,anonymous,propagate,flp} from './reseau-temps-ga03.mjs'
import {broadcast} from './oral-ga03.mjs'
import {seq,rows} from './juge-gi03.mjs'

const flpModel={processes:2,asynchronous:true,reliable:true,agreement:true,nontrivial:true,
  deterministic:true,crashPossible:true}
rows(flp(flpModel),'Obstruction',[[]])
for(const k of Object.keys(flpModel))rows(flp({...flpModel,[k]:k==='processes'?1:false}),'Obstruction',[])
const spec={size:3,actions:['a'],initial:[0],goals:[2],safe:[0,1,2],
  responses:[[0,'a',[1,2]],[1,'a',[0]],[2,'a',[]]]}
rows(protocol(spec).proof,'Safety',[[]]);rows(protocol(spec).proof,'Progress',[])
rows(protocol({...spec,fair:[[1],[0]]}).proof,'Progress',[])
rows(protocol({...spec,fair:[[1],[2]]}).proof,'Progress',[[]])
rows(protocol({...spec,safe:[0,2]}).proof,'Safety',[])
rows(protocol({...spec,responses:[[0,'a',[]],...spec.responses.slice(1)]}).proof,'Deadlock',[[0]])
rows(protocol({...spec,responses:spec.responses.slice(1)}).proof,'Progress',[])
const nodes=['a','b','c','d']
const ring={nodes,ports:['next'],initial:nodes.map(()=>0),synchronous:true,deterministic:true,anonymous:true,
  edges:nodes.map((x,i)=>[x,'next',nodes[(i+1)%4]]),permutations:[['b','c','d','a']]}
rows(anonymous(ring).proof,'Impossible',[[]])
for(const change of [{initial:nodes},{deterministic:false},{anonymous:false},{edges:ring.edges.slice(1)},
  {permutations:[['a','a','b','c']]},{permutations:[]}]){
  rows(anonymous({...ring,...change}).proof,'Impossible',[])
}
const edges=[[0,1],[1,2],[0,2]]
const periods=seq(8).map(m=>edges.filter((_,i)=>m>>i&1))
let sequences=0,scenarios=0
for(const first of periods)for(const second of periods){
  const windows=[first,second],{proof}=propagate({size:3,windows})
  let bits=[1,2,4],once
  for(const k of [0,1]){
    for(const active of windows){
      const prev=bits.slice()
      for(const [a,b] of active){bits[a]|=prev[b];bits[b]|=prev[a]}
    }
    if(!k)once=bits.every(x=>x===7)
  }
  rows(proof,'Once',once?[[]]:[])
  rows(proof,'Complete',bits.every(x=>x===7)?[[]]:[])
  rows(proof,'ConnectedUnion',bits.every(x=>x===7)?[[]]:[])
  sequences++
}
const example=propagate({size:3,windows:[[[0,1]],[[1,2]]]})
assert(example.proof('First').some(row=>row.join()==='2,2,0'))
rows(propagate({size:3,windows:[edges],directed:true}).proof,'Complete',[])

const base={nodes,commander:'a',synchronous:true,oral:true,complete:true,f:1,order:1}
assert.equal(broadcast({...base,nodes:nodes.slice(0,3)}).status,'impossible')
assert.equal(broadcast({...base,oral:false}).status,'outside')
assert.equal(broadcast(base,1).status,'interrupted')
for(const bad of nodes)for(const order of [0,1]){
  const receivers=nodes.filter(x=>x!==bad&&x!=='a')
  const path=bad==='a'?['a']:['a',bad]
  for(const mask of seq(2**receivers.length)){
    const messages=receivers.map((x,i)=>[path,x,mask>>i&1])
    const {trace}=broadcast({...base,order,faults:[bad],messages})
    const expected=bad==='a'?+(messages.reduce((s,[,,v])=>s+v,0)>=2):order
    rows(trace,'Output',receivers.map(x=>[x,expected]))
    rows(trace,'Conflict',[]);rows(trace,'Wrong',[]);scenarios++
  }
}
const seven={...base,nodes:[...nodes,'e','f','g'],f:2,faults:['b','c']}
rows(broadcast(seven).trace,'Output',['d','e','f','g'].map(x=>[x,1]))
console.log(JSON.stringify({sequences,scenarios,symmetries:7,flp:8}))
