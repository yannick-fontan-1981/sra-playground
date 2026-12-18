import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {combinations,analogy} from './roles-ga07.mjs'

const zero=x=>({x,parents:[],rows:[[0]]})
const contexts=[{id:'u',values:{}}]
const source={contexts,models:[{id:'switch',laws:[zero('S'),{x:'L',parents:['S'],rows:[[0,0],[1,1]]}]}]}
const key={source,control:['S',0,1],signal:'L'}
const names=['A','B','C']
const request={controls:names.map(x=>[x,0,1]),output:'Y',goal:1}
function spec(m){
  const gate={x:'Y',parents:names,rows:seq(8).map(i=>[i&1,i>>1&1,i>>2,m>>i&1])}
  return {contexts,models:[{id:'target',laws:[...names.map(zero),gate]}]}
}
let alignments=0,joints=0,substitutes=0
for(const m of seq(256)){
  const target=combinations(spec(m),request),p=target.proof
  const win=h=>m>>h&1
  const valid=seq(8).filter(win),mins=valid.filter(h=>!valid.some(k=>k!==h&&(h&k)===k))
  rows(p,'Minimal',mins.map(h=>['target','u',h]))
  const joint=[],sub=[]
  for(const h of seq(8))for(const x of seq(3))for(const y of seq(3)){
    if(x===y||h&(1<<x|1<<y)||win(h)||!win(h|1<<x|1<<y))continue
    const j=win(h|1<<x)+win(h|1<<y)
    if(j!==1)(j===0?joint:sub).push(['target','u',h,names[x],names[y]])
  }
  rows(p,'Joint',joint);rows(p,'Substitute',sub)
  joints+=joint.length;substitutes+=sub.length
  const q=analogy(target,key).proof
  const expected=win(0)?[]:mins
  rows(q,'Minimal',expected.map(h=>['target',h]))
  const drops=expected.flatMap(h=>seq(3).filter(i=>h>>i&1).map(i=>['target',h,names[i],h^(1<<i),'u']))
  rows(q,'Removal',drops)
  if(m===136)rows(q,'Mechanism',[['target',3]])
  alignments+=q('Mechanism').length
}
assert.equal(combinations(spec(136),request,7).status,'interrupted')
assert.throws(()=>analogy(combinations(spec(136),request),{...key,source:{...source,contexts:[{id:'other',values:{}}]}}),/alignement/)
console.log(JSON.stringify({functions:256,alignments,joints,substitutes}))
