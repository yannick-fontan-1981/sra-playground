import assert from 'node:assert/strict'
import {seq,rows,event,history} from './juge-gi03.mjs'
import {reconsider,recheck,reconcile} from './revision-gi05.mjs'

let revisions=0
const theory={facts:['push','pull','wait','left','right'],rules:[
  ['step','right',['push']],['back','left',['pull']]]}
const options=[
  event('h',{Option:[['door','test','push',0]],Chosen:[[]],Expect:[['move',1]]}),
  event('j',{Option:[['door','test','pull',0]],Expect:[['move',0]]}),
  event('k',{Option:[['door','test','wait',0]]}),
  event('other',{Option:[['wall','test','push',0]],Expect:[['move',1]]})]
for(const mask of seq(64))for(const asOf of [1,2,3]){
  const valid=(mask&15)===0&&asOf>=2
  const v=mask>>4&1,block=!!(mask&32)&&asOf>=1
  const reply=event('r',{Result:[[mask&1?'window':'door',mask&2?'other':'test',mask&4?'heat':'move',v,1]]},
    {scope:mask&8?'b':'a',revision:2})
  const stuck=event('s',{Block:[['h','door','test',1]]},{revision:1})
  const {proof:p,branches}=reconsider(history([...options,reply,...(mask&32?[stuck]:[])],
    {scopes:['a','b'],asOf}),{},theory)
  rows(p,'Refuted',valid?[[v?'j':'h']]:[])
  rows(p,'Agree',valid?[[v?'h':'j','r','move']]:[])
  const trigger=block?1:valid&&!v?2:undefined
  rows(p,'Trigger',trigger?[['h',trigger]]:[])
  rows(p,'Open',trigger?[['h','k','wait'],...(!valid||!v?[['h','j','pull']]:[])]:[])
  for(const b of branches)rows(b.proof,'True',b.to==='j'?[['pull'],['left']]:[['wait']])
  revisions++
}
const late=event('late',{Result:[['door','test','move',0,2]]},{revision:4})
const early=event('early',{Result:[['door','test','move',0,1]]},{revision:2})
const r=reconsider(history([{...options[0],revision:3},...options.slice(1),late,early]),{},theory)
rows(r.proof,'First',[['h',3]])
rows(r.proof,'Abstain',[['k','early','move'],['k','late','move']])
rows(r.proof,'Survives',[['j','a','door','test','pull'],['k','a','door','test','wait'],
  ['other','a','wall','test','push']])

const tainted=history([{...options[0],artifact:{raw:true,game:'a',family:'f',uses:[],claims:['push']}},
  ...options.slice(1),early,event('derived',{},{artifact:{raw:false,game:'a',family:'f',uses:['h'],claims:['right']}})])
for(const b of reconsider(tainted,{},theory).branches)
  assert(!b.proof('True').some(([x])=>['push','right'].includes(x)))
const arm=(id,engine,cost,withM,budget=5)=>event(id,{Run:[['s','w','g',budget]],
  Engine:[[engine]],Score:[[cost,2]],Method:withM?[['m',1]]:[]})
const old=arm('old','v1',1,true)
const label=event('rec',{Advice:[['old','m',1,'commands',1]]})
let checks=0
for(const x of seq(4))for(const y of seq(4))for(const b of [4,5]){
  const data=history([old,label,arm('plus','v2',x,true),arm('minus','v2',y,false,b),arm('v0','v1',0,false)])
  const p=recheck(data,seq(7),'v2')
  const expected=b!==5?'Unknown':x===y?'Neutral':x<y?'Confirmed':'Reversed'
  for(const k of ['Confirmed','Reversed','Neutral','Unknown','Mixed'])rows(p,k,k===expected?[['rec']]:[])
  checks++
}
rows(recheck(history([label]),seq(7),'v2'),'Unknown',[['rec']])
rows(recheck(history([old,label]),seq(7),'v1'),'CurrentAdvice',[['rec']])
const mixed=history([old,label,arm('a','v2',1,true),arm('b','v2',2,false),arm('c','v2',3,true)])
rows(recheck(mixed,seq(7),'v2'),'Mixed',[['rec']])

// Chaque bit relie deux des quatre versions. Un dernier nœud les réunit.
let merges=0
const ids=['a','b','c','d']
for(const mask of seq(64)){
  let bit=0
  const versions=ids.map((id,i)=>({id,parents:ids.slice(0,i).filter(()=>mask>>bit++&1)}))
  versions.push({id:'m',parents:ids})
  function before(x,y){
    return versions.find(v=>v.id===y).parents.some(q=>q===x||before(x,q))
  }
  for(const ops of seq(16)){
    const add=ids.filter((_,i)=>ops>>i&1)
    const erase=ids.filter(x=>!add.includes(x))
    const events=ids.map(id=>event(id,{[add.includes(id)?'Add':'Erase']:[['value']]},{version:id}))
    const p=reconcile(history(events,{versions,head:'m'}))
    const row=x=>[x,'a','value']
    rows(p,'ObservedRemove',add.filter(x=>!erase.some(y=>before(x,y))).map(row))
    rows(p,'RemoveWins',add.filter(x=>erase.every(y=>before(y,x))).map(row))
    rows(p,'Concurrent',add.flatMap(x=>erase.filter(y=>!before(x,y)&&!before(y,x)).map(y=>[x,y])))
    merges++
  }
}
console.log(JSON.stringify({revisions,checks,merges}))
