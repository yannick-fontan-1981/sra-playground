import assert from 'node:assert/strict'
import {seq,event,history,rows} from './juge-gi03.mjs'
import {causes,calculate} from './mecanismes-ga07.mjs'

const copy=(x,p)=>({x,parents:[p],rows:[[0,0],[1,1]]})
const gate=(x,p,q,m)=>({x,parents:[p,q],rows:seq(4).map(i=>[i&1,i>>1,m>>i&1])})
const worlds=[0,1].map(U=>({id:String(U),values:{U}}))
const cfg={target:'Y',queries:[{id:'on',set:{X:1},lock:['M']}]}
let worldsChecked=0,direct=0,mediated=0,cancel=0
// Toutes les fonctions M(X,U) et Y(X,M), mêmes U dans les trois évaluations.
for(const a of seq(16))for(const b of seq(16)){
  const spec={contexts:worlds,models:[{id:'m',laws:[copy('X','U'),gate('M','X','U',a),gate('Y','X','M',b)]}]}
  const {proof:p,actual}=causes(history([]),spec,cfg)
  for(const u of [0,1]){
    const f=(x,t)=>a>>(x+2*t)&1,y=(x,m)=>b>>(x+2*m)&1
    const y0=y(u,f(u,u)),y1=y(1,f(1,u)),ym=y(1,f(u,u))
    const flag=k=>p(k).some(([m,i,q])=>i===String(u)&&q==='on')
    assert.equal(flag('Direct'),ym!==y0)
    assert.equal(flag('Indirect'),ym!==y1)
    assert.equal(flag('Total'),y0!==y1)
    assert(actual('Value').some(([m,i,q,x,v])=>q==='on'&&i===String(u)&&x==='Y'&&v===y1))
    worldsChecked++;direct+=+(ym!==y0);mediated+=+(ym!==y1);cancel+=+(y0===y1&&ym!==y0)
  }
}
const rivals={contexts:worlds,models:['X','M'].map(p=>({id:p,laws:[copy('X','U'),copy('M','X'),copy('Y',p)]}))}
const query={target:'Y',queries:[...cfg.queries,{id:'cut',set:{X:1,M:0}},
  {id:'replace',change:[copy('Y','M')]}]}
const log=[event('facts',{Evidence:[['X',0],['Y',0]]}),event('lab',{Experiment:[['cut','Y',0]]},{revision:3})]
const before=causes(history(log,{asOf:2}),rivals,query).proof,after=causes(history(log),rivals,query).proof
rows(before,'Ambiguous',[['on']])
rows(before,'Live',[['X','0'],['M','0']])
rows(after,'Live',[['M','0']])
rows(after,'Verdict',[['on','mediated']])
rows(after,'Rejected',[['X']])
assert(after('Withdrawn').some(([q,x,v])=>q==='cut'&&x==='Y'&&v===1))
assert(after('Consensus').some(([q,x,v])=>q==='cut'&&x==='Y'&&v===0))
assert(!after('Withdrawn').some(([q,x,v])=>q==='on'&&x==='Y'&&v===1))
assert(after('Added').some(([m,q,x,y])=>m==='X'&&q==='replace'&&x==='M'&&y==='Y'))
assert(after('Removed').some(([m,q,x,y])=>m==='X'&&q==='replace'&&x==='X'&&y==='Y'))
const none=causes(history([event('bad',{Evidence:[['X',1],['Y',0]]})]),rivals,query).proof
rows(none,'Inconsistent',[[]]);rows(none,'Certain',[])
const story={contexts:[{id:'u',values:{U:1}}],models:[{id:'delay',laws:[
  copy('old','U'),copy('new','U'),copy('Y','old'),copy('later','Y')]}]}
const probe=causes(history([]),story,{target:'Y',at:'c',times:['a','b','c','d'],queries:[
  {id:'previous',time:'a',set:{old:0}},{id:'recent',time:'b',set:{new:0}},
  {id:'future',time:'d',set:{later:0}},{id:'edit',change:[{x:'Y',parents:[],rows:[[0]]}]}]}).proof
const dual={...story,models:[...story.models,{id:'immediate',laws:[copy('old','U'),copy('new','U'),copy('Y','new'),copy('later','Y')]}]}
const ambiguous=causes(history([]),dual,{target:'Y',at:2,times:[0,1,2],queries:[
  {id:'old',time:0,set:{old:0}},{id:'new',time:1,set:{new:0}}]}).proof
rows(ambiguous,'Possible',[['old'],['new']]);rows(ambiguous,'Necessary',[])
rows(probe,'Necessary',[['previous']]);rows(probe,'Absent',[['recent']])
rows(probe,'Delay',[['previous',2],['recent',1]])
assert(probe('Changed').some(([m,u,q,x])=>q==='edit'&&x==='later'))
assert.throws(()=>calculate(story,{Scenario:[[0]],replace:[[0,copy('old','Y')]]}),/cycle/)
assert.throws(()=>calculate(story,{Scenario:[[0]],replace:[[0,{x:'Y',parents:[],rows:[]}]]}),/incomplète/)
console.log(JSON.stringify({worldsChecked,direct,mediated,cancel}))
