import assert from 'node:assert/strict'
import {seq,rows,history,event} from './juge-gi03.mjs'
import {model,memory,prepareTest} from './juge-gi06.mjs'
import {journal} from './perspective-gi06.mjs'
import {plan} from './plan-gi06.mjs'

const ask={ticks:seq(4),start:'token'}
let games=0,decisions=0
// Juge direct par arbres d'actions et de signaux. Aucune numérotation de croyances.
function oracle(spec,belief,t,probe=false){
  if(probe?new Set(belief.map(x=>spec.classes[x])).size===1:belief.every(x=>spec.goals.includes(x)))return {time:0,actions:[]}
  let time=Infinity,actions=[]
  if(!t)return {time,actions}
  for(const a of spec.actions){
    const steps=belief.map(x=>spec.responses.find(([u,b])=>x===u&&a===b)[2])
    if(steps.some(xs=>!xs.length))continue
    const post=[...new Set(steps.flat())]
    if(spec.safe&&post.some(y=>!spec.safe.includes(y)))continue
    const dt=1+Math.max(...[...new Set(post.map(x=>spec.signals[x]))].map(s=>
      oracle(spec,post.filter(x=>spec.signals[x]===s),t-1,probe).time))
    if(dt===Infinity||dt>time)continue
    if(dt<time){time=dt;actions=[]}
    actions.push(a)
  }
  return {time,actions}
}
function check(spec,probe=false){
  const env=prepareTest(spec)
  const p=plan(env,{...ask,probe}).proof
  const goal=oracle(spec,spec.initial,3,probe)
  rows(p,'Delay',goal.time===Infinity?[]:[[goal.time]])
  assert.deepEqual([...new Set(p('Predict').map(([a])=>a))].sort(),goal.actions.sort())
  rows(p,'Failed',goal.time===Infinity?[[]]:[])
  decisions+=goal.actions.length
  games++
}
for(const code of seq(256))for(const split of [false,true]){
  const moves=seq(4).map(k=>[0,1].filter(x=>code>>(2*k+x)&1))
  check(model(split?['a','b']:['a','a'],split?[0]:[0,1],[1],{l:moves.slice(0,2),r:moves.slice(2)}))
}

// Le bit est invisible avant le test. Jouer au hasard ne garantit rien.
const spec=model(['?','?','zero','one','ok'],[0,1],[4],{
  test:[[2],[3],[2],[3],[]],l:[[4],[],[4],[],[]],r:[[],[4],[],[4],[]]},
  {objects:['token'],holds:[[4,'done','token','token']]})
const item=memory('skill',{skill:{roles:['x'],input:'x',output:'x',kind:'finish',add:[['done','x','x']]}})
const env=prepareTest(spec,[item])
const join=plan(env,{...ask,steps:['finish']}).proof
rows(join,'Delay',[[2]])
assert.deepEqual(join('Predict').map(([a])=>a),['test','test'])
for(const [obs,a] of [['one','r'],['zero','l']]){
  const p=plan(env,{...ask,steps:['finish'],actual:[['test',obs,0,0]]}).proof
  assert.deepEqual(p('Continue').map(r=>r.slice(0,4)),[[a,'skill',0,'ok']])
}
const blind={...spec,signals:['?','?','?','?','ok']}
rows(plan(prepareTest(blind,[item]),{...ask,steps:['finish']}).proof,'Failed',[[]])
const shared={...blind,responses:blind.responses.map(([u,a,ys])=>[u,a,u===1&&a==='l'?[4]:ys])}
rows(plan(prepareTest(shared,[item]),{...ask,steps:['finish']}).proof,'Delay',[[1]])
check(spec)
check(blind)
check({...spec,safe:[0,1,2,4]})

// Deux modèles rivaux déroulés. Seule une deuxième commande trahit la mémoire.
const rival=model(['?','?','?','?','x','y'],[0,1],[],{
  touch:[[2],[3],[2],[3],[4],[5]],read:[[0],[1],[4],[5],[4],[5]]},
  {classes:['memory','switch','memory','switch','memory','switch']})
check(rival,true)
check({...rival,signals:rival.signals.map(()=>'?')},true)
rows(plan(prepareTest(rival),{...ask,probe:true}).proof,'Delay',[[2]])
assert.equal(prepareTest({...rival,past:[['read','x']]}).status,'inconsistent')
assert.equal(prepareTest(rival,[],63).status,'interrupted')

// Le choix du second test doit dépendre du résultat du premier.
const adaptive=model(['?','?','A','A','B','B'],[0,1],[],{
  split:[[2,4],[3,5],[],[],[],[]],l:[[],[],[0],[3],[],[]],r:[[],[],[],[],[0],[5]]},
  {classes:rival.classes})
check(adaptive,true)
for(const [signal,a] of [['A','l'],['B','r']]){
  const p=plan(prepareTest(adaptive),{...ask,probe:true,actual:[['split',signal,0,0]]}).proof
  assert.deepEqual([...new Set(p('Continue').map(([move])=>move))],[a])
}
const terminal=prepareTest(model(['finished'],[0],[0],{idle:[[0]]}))
rows(plan(terminal,{...ask,actual:[['idle','finished',0,0]]}).proof,'Mismatch',[[0]])

// Même monde, journaux différents. Le déplacement n'est pas vu de tous.
const world=model(['A','B','goal'],[0],[2],{move:[[1],[1],[]],left:[[2],[],[]],right:[[],[2],[]]})
const log=history([event('move',{VisibleTo:[['observer']],Observation:[[2,'move','B']]},{revision:3})])
for(const [agent,x,choice] of [['observer',1,'right'],['visitor',0,'left']]){
  const current=prepareTest({...world,journal:journal(log,agent)})
  rows(current.proof,'State',[[x]])
  assert.deepEqual(plan(current,ask).proof('Predict').map(([a])=>a),[choice])
}
console.log(JSON.stringify({games,decisions,agents:2,hiddenBit:3}))
