import assert from 'node:assert/strict'
import {seq,rows,event,history} from './juge-gi03.mjs'
import {schedule,review,recallCost} from './agenda-ga06.mjs'

const frame=(i,t)=>event('e'+i,{Window:[[1]],...t},{revision:i})
let traces=0,wakes=0
for(let m=0;m<32;m++){
  const events=seq(5).map(i=>frame(i,{Register:i===0?[['task']]:[],Fact:m>>i&1?[['key']]:[]}))
  const p=schedule(history(events),{tasks:[{id:'task',cost:1,need:['key']}],threshold:2})
  const expected=seq(5).filter(i=>(m>>i&1)&&(!i||!(m>>(i-1)&1)))
  rows(p,'Wake',expected.map(i=>['e'+i,'task']))
  rows(p,'Alert',seq(5).filter(i=>i>=2&&(m>>i&1)).map(i=>['e'+i,'task',i]))
  traces++;wakes+=expected.length
}
const tasks=['a','b','c'].map(id=>({id,cost:1})),spec={tasks,threshold:2}
const log=[frame(0,{Register:tasks.map(t=>[t.id])})]
for(let i=1;i<5;i++){
  const id=tasks[(i-1)%3].id
  log.push(frame(i,{Served:[[id]],Register:[[id]]}))
}
const q=schedule(history(log),spec)
rows(q,'Pick',seq(5).map(i=>['e'+i,tasks[i%3].id]))
rows(schedule(history(log,{asOf:1}),spec),'Next',[['b']])
const stopped=schedule(history([frame(0,{Register:[['a'],['b']],Fact:[['danger']]}),
  frame(1,{Cancel:[['a']],Window:[[0]]}),frame(2,{})]),
  {threshold:1,tasks:[{id:'a',cost:1,avoid:['danger']},tasks[1]]})
rows(stopped,'Deferred',[['e0','e1','b']]);rows(stopped,'Next',[['b']])
rows(stopped,'Wake',[['e0','b']])

const policy={ban:[['a','banned']],context:[['map','ok']]}
const records=[
  event('other',{Origin:[['other']],Estimate:[['path',0,0]]}),
  event('good',{Origin:[['other']],Estimate:[['pose',2,3]],Need:[['map','ok']]}),
  event('tie',{Origin:[['other']],Estimate:[['pose',1,5]]}),
  event('bad',{Origin:[['other']],Estimate:[['pose',7,0]]}),
  event('wrong',{Origin:[['other']],Estimate:[['pose',0,0]],Need:[['map','x']]}),
  event('self',{Origin:[['other']],Estimate:[['pose',0,0]]},{source:'banned'}),
  event('copy',{Origin:[['other']],Copy:[['self']],Estimate:[['pose',0,0]]})
]
const r=recallCost(history(records),{question:'pose',limit:6,direct:6,policy})
rows(r.eligible,'Irrelevant',[['other']])
rows(r.eligible,'Filtered',[['self'],['copy'],['wrong']])
rows(r.proof,'Prefer',[['good']]);rows(r.proof,'Advantage',[['good',1]])
rows(r.proof,'Over',[['bad']]);rows(r.proof,'Tied',[['tie']])
rows(recallCost(history(records),{question:'pose',limit:4,direct:4,policy}).proof,'Keep',[[0]])

let audits=0,extensions=0
const params={focus:'old',levels:['short','long'],limit:5}
for(const a of seq(4))for(const b of seq(4))for(const c of seq(4))for(const d of seq(4)){
  const data=[event('old',{Trial:[['A','short',a,b]],Stalled:[[]]}),
    event('new',{Trial:[['A','long',c,d]]}),event('unfair',{Trial:[['B','long',0,0]]})]
  const check=review(history(data),params).proof
  const better=c+d<=5&&c+d<a+b
  rows(check,'Prefer',better?[['new']]:[])
  rows(check,'Keep',a+b<=5&&a+b<=c+d?[['old']]:[])
  rows(check,'Impossible',a+b>5&&c+d>5?[[]]:[])
  audits++;extensions+=+better
}
assert.equal(review(history([event('old',{Trial:[['A','short',1,2]]})]),params).status,'unknown')
console.log(JSON.stringify({traces,wakes,audits,extensions,picks:q('Pick').length}))
