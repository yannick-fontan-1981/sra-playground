import assert from 'node:assert/strict'
import {rows,event,history,seq} from './juge-gi03.mjs'
import {model,memory,prepareTest} from './juge-gi06.mjs'
import {generalize,transferAudit} from './essais-gi06.mjs'
import {library} from './motifs-gi06.mjs'

const role=kind=>memory(kind,{skill:{kind,input:'r',output:'r',roles:['r'],post:[[kind,'r','r']]}})
const originals=[role('a'),role('b')]
const spec=model(['start','doneA','doneB'],[0],[1,2],{x:[[1],[1],[1]],y:[[2],[2],[2]]},
  {objects:['p'],holds:[[1,'a','p','p'],[2,'b','p','p']]})
const request={width:2,ticks:[0,1,2],start:'p'}
const patterns=[['a','a'],['a','b'],['b','a'],['b','b']]
let suites=0,novelties=0
for(const m of seq(16))for(const blocked of [true,false]){
  const sample=patterns.filter((_,i)=>m>>i&1)
  const records=[...originals,...sample.map((v,i)=>memory('s'+i,{sample:v})),
    memory('target-case',{sample:['a','b']},'target')]
  const current=blocked?{...spec,responses:spec.responses.map(([x,a,ys])=>[x,a,x===1&&a==='y'?[]:ys])}:spec
  const r=generalize(prepareTest(current,records),request)
  const unseen=patterns.filter(p=>!sample.includes(p)&&p.every((k,i)=>sample.some(q=>q[i]===k)))
  assert.equal(r.status,'complete')
  const decoded=q=>r.cases('Required').filter(([j])=>j===q).sort((u,v)=>u[1]-v[1]).map(row=>row[2]).join('')
  assert.deepEqual([...r.plans.keys()].map(decoded).sort(),unseen.map(p=>p.join('')).sort())
  const failed=unseen.filter(([x,y])=>blocked&&x==='a'&&y==='b')
  assert.deepEqual(r.proof('Counterexample').map(([q])=>decoded(q)),failed.map(p=>p.join('')))
  rows(r.proof,'Empty',unseen.length?[]:[[]])
  rows(r.proof,'Success',unseen.length&&!failed.length?[[]]:[])
  novelties+=unseen.length
  suites++
}
const repeated=['a','b'].map(k=>memory('sample'+k,{sample:[k,k,k,k]}))
assert.equal(generalize(prepareTest(spec,repeated,8),{...request,width:4}).status,'interrupted')

const arm=(id,methods,n,l,budget=5,engine='v')=>event(id,{Run:[['s','level',7,budget]],
  Score:[[n,l]],Engine:[[engine]],Method:methods.map(x=>[x,1])})
const query={start:'s',world:'level',seed:7,budget:5,engine:'v',axis:'commands',memories:[['a',1],['b',1]]}
let comparisons=0
for(const a of seq(4))for(const b of seq(4))for(const budget of [4,5])for(const eng of ['v','old']){
  const result=transferAudit(history([arm('on',['a','b'],a,2),arm('off',['b'],b,1,budget,eng)]),seq(7),query)
  const ok=budget===5&&eng==='v'
  rows(result.proof,'Test',ok?[['on','off','a',1,Math.sign(b-a)||0,Math.abs(a-b)]]:[])
  assert.deepEqual(result.withdraw,ok&&a>b?['a']:[])
  comparisons++
}
const log=history([arm('on',['a','b'],3,2),arm('off',['b'],2,1)])
const {withdraw}=transferAudit(log,seq(7),query)
assert.deepEqual(transferAudit(log,seq(7),{...query,axis:'levels'}).withdraw,[])
const archive=history([...originals,memory('child',{},'source',['a'])])
assert.deepEqual(library(archive,{target:'target',withdraw}).map(x=>x.id),['b'])
assert.equal(library(archive,{target:'target'}).length,3)
const mixed=transferAudit(history([arm('yes',['a'],1,1),arm('no',[],2,1),arm('also',['a'],3,1)]),seq(7),query)
rows(mixed.proof,'Mixed',[['a',1]])
assert.deepEqual(mixed.withdraw,[])
console.log(JSON.stringify({suites,novelties,comparisons}))
