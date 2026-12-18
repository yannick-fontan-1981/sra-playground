import assert from 'node:assert/strict'
import {event,history,seq,rows} from './juge-gi03.mjs'
import {guard,roll,audit} from './flux-ga05.mjs'

const plan='p',length=3,forecast=event('f',{Forecast:seq(length).map(i=>[plan,i+1,0])})
let prefixes=0
for(const m of seq(8)){
  const stream=[forecast,...seq(length).map(i=>event('r'+i,{Actual:[[plan,i+1,m>>i&1]]},{revision:i+1}))]
  for(const asOf of seq(4)){
    const p=guard(history(stream,{asOf}),{plan,length})
    const bad=seq(asOf).find(i=>m>>i&1)
    rows(p,'First',bad===undefined?[]:[[bad+1,'f','r'+bad]])
    rows(p,'Permit',bad===undefined&&asOf<3?[[asOf+1,'f']]:[])
    rows(p,'Complete',asOf===3&&!m?[[]]:[])
    prefixes++
  }
}
const broken=guard(history([forecast,event('gap',{Actual:[[plan,2,1]]},{revision:1})]),{plan,length})
rows(broken,'Permit',[]);rows(broken,'Invalid',[[1]])
const late=guard(history([forecast,event('a',{Actual:[[plan,1,0]]})]),{plan,length})
rows(late,'Invalid',[[1]]);rows(late,'Permit',[])

const states=[0,1,2],actions=['a','b'],updates=[event('s',{State:[[0]]}),event('drift',{State:[[1]]},{revision:1})]
let decisions=0
// Juge direct par attracteur fini, toutes les réponses d'une commande sont requises.
for(let m=0;m<256;m++){
  const responses=states.flatMap(x=>actions.map((a,i)=>{
    const mask=m>>(4*x+2*i)&3
    return [x,a,x===2?[]:[1-x,2].filter((_,k)=>mask>>k&1)]
  }))
  const model={size:3,initial:[0],goals:[2],actions,responses}
  const times=[Infinity,Infinity,0]
  for(let d=1;d<=2;d++){
    const prior=times.slice()
    for(const [x,a,ys] of responses)if(ys.length&&ys.every(y=>prior[y]<d))times[x]=Math.min(times[x],d)
  }
  const p=roll(history(updates,{asOf:0}),{model,horizon:2}).proof
  const offers=p('NextAction')
  assert.equal(!!offers.length,times[0]<=2)
  for(const [e,a,d] of offers){
    const [, ,ys]=responses.find(([x,b])=>x===0&&b===a)
    assert(ys.length&&ys.every(y=>times[y]<d));assert.equal(d,times[0]);assert.equal(e,'s')
    decisions++
  }
}
const model={size:3,actions,initial:[0],goals:[2],
  responses:[[0,'a',[1]],[0,'b',[]],[1,'a',[]],[1,'b',[2]],[2,'a',[]],[2,'b',[]]]}
rows(roll(history(updates,{asOf:0}),{model,horizon:1}).proof,'Later',[['s']])
rows(roll(history(updates,{asOf:0}),{model,horizon:2}).proof,'NextAction',[['s','a',2]])
rows(roll(history(updates),{model,horizon:2}).proof,'NextAction',[['drift','b',1]])
assert.equal(roll(history(updates),{model:{...model,responses:model.responses.slice(1)},horizon:2}).status,'unknown')

const report=(id,tables,revision,uses=[])=>event(id,tables,{revision,artifact:{
  raw:!uses.length,uses,game:'x',family:'f',claims:[]}})
const sim=report('sim',{Transition:[[0,'a',1],[1,'a',0]],Output:[[0,'pos',0],[1,'pos',1],[0,'ui',2],[1,'ui',2]]},0)
const episode=(id,pos,uses=[])=>report(id,{Initial:[[0]],Command:[[1,'a'],[2,'a']],
  ActualValue:[[1,'pos',pos],[2,'pos',0],[1,'ui',2],[2,'ui',id==='u'?2:0]]},1,uses)
const spec={model:'sim',episodes:['u','v'],fields:['pos','ui'],horizon:2,separate:[['sim','u'],['sim','v']]}
const run=(v,opts=spec)=>audit(history([sim,episode('u',0),v]),opts)
const r=run(episode('v',1))
rows(r.proof,'Rate',[[1,'pos',1,2],[2,'pos',0,2],[1,'ui',0,2],[2,'ui',1,2]])
rows(run(episode('v',0)).simulation,'Prediction',r.simulation('Prediction'))
for(const check of [run(episode('v',1,['sim'])),run(episode('v',1),{...spec,separate:[]}),
  audit(history([sim,episode('u',1)]),spec)])rows(check.proof,'Rate',[])
const incomplete=episode('v',1)
incomplete.tables.ActualValue.pop()
const p=run(incomplete).proof
rows(p,'Gap',[['v',2,'ui']])
assert.equal(p('Rate').length,3)
console.log(JSON.stringify({prefixes,models:256,decisions,rates:r.proof('Rate').length}))
