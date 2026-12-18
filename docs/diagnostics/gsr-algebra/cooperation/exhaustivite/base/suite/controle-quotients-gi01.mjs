import assert from 'node:assert/strict'
import {symmetries,categories} from './quotients-gi01.mjs'
import {rows} from './juge-gi03.mjs'

const states=['a','b'],actions=['l','r']
const edges=states.flatMap(x=>actions.flatMap(a=>states.map(y=>[x,a,y])))
const flip=([x,a,y])=>[x==='a'?'b':'a',a==='l'?'r':'l',y==='a'?'b':'a']
const generators=[{images:['b','a'],commands:['r','l']}]
let automorphisms=0,lifts=0
for(let m=0;m<256;m++){
  const graph=edges.filter((_,i)=>m>>i&1)
  const p=symmetries({states,actions,generators,goals:states,edges:graph})
  const valid=graph.every(e=>graph.some(f=>f.join()===flip(e).join()))
  rows(p,'Verified',valid?[[]]:[])
  if(!valid){rows(p,'Class',[]);rows(p,'Quotient',[]);continue}
  automorphisms++
  rows(p,'Class',[['a','a'],['b','a']])
  const expected=actions.filter(a=>graph.some(([x,b])=>x==='a'&&a===b)).map(a=>['a',a,'a'])
  rows(p,'Quotient',expected)
  for(const [,a] of expected)for(const x of states){
    const local=x==='a'?a:flip(['a',a,'a'])[1]
    const actual=p('Lift').filter(([,b,,y])=>a===b&&x===y).map(r=>r.slice(3))
    assert.deepEqual(actual.sort(),graph.filter(([y,b])=>y===x&&b===local).sort())
    lifts+=actual.length
  }
}
rows(symmetries({states,actions,edges,generators,goals:['a']}),'Verified',[])
rows(symmetries({states,actions,edges,goals:[],generators:[{images:['b','b']}]}),'Invalid',[[0]])
const s=['a','b','c','goal']
const rotation=symmetries({states:s,actions:['exit'],goals:['goal'],
  edges:s.slice(0,3).map(x=>[x,'exit','goal']),generators:[{images:['b','c','a','goal']}]})
rows(rotation,'Class',[['a','a'],['b','a'],['c','a'],['goal','goal']])
rows(rotation,'Quotient',[['a','exit','goal']])
assert.equal(rotation('Lift').length,3)
const objects=['key','valve','fragile'],contexts=['door']
const starts=objects.map((x,i)=>[x,'door',i])
const spec={size:6,actions:['use'],initial:[0,1,2],
  observations:['ready','ready','ready','open','open','gone'],
  responses:[3,3,4,3,5,5].map((y,i)=>[i,'use',[y]])}
const run=(sp=spec,ss=starts)=>categories(sp,{objects,contexts,starts:ss})
const c=run()
assert.equal(c.status,'complete')
rows(c.proof,'Equivalent',objects.flatMap((x,i)=>objects.flatMap((y,j)=>(i===2)===(j===2)?[[x,y]]:[])))
rows(c.proof,'CertainGap',[['key','fragile','door'],['valve','fragile','door'],
  ['fragile','key','door'],['fragile','valve','door']])
rows(run(spec,starts.slice(0,2)).proof,'Absent',[['fragile','door']])
assert.equal(run({...spec,responses:spec.responses.slice(1)}).status,'unknown')
// Comparaison indépendante des traces de toutes les machines unaires à deux états.
let machines=0
for(let m=0;m<16;m++){
  const next=[m&1,m>>1&1],observations=[String(m>>2&1),String(m>>3&1)]
  const r=categories({size:2,initial:[0,1],actions:['u'],observations,
    responses:next.map((y,i)=>[i,'u',[y]])},{objects:states,contexts,starts:states.map((x,i)=>[x,'door',i])})
  const trace=i=>Array.from({length:5},()=>{const v=observations[i];i=next[i];return v}).join()
  rows(r.proof,'Equivalent',states.flatMap((x,i)=>states.flatMap((y,j)=>trace(i)===trace(j)?[[x,y]]:[])))
  machines++
}
console.log(JSON.stringify({graphs:256,automorphisms,lifts,machines,classes:c.proof('Equivalent').length}))
