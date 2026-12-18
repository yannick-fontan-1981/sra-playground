import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {dialogue} from './dialogue-ga04.mjs'
const stats={contexts:0,repairs:0,projections:0}
const sort=xs=>xs.map(x=>JSON.stringify(x)).sort()
const same=(got,want)=>assert.deepEqual(sort(got),sort(want))
const frames=[['r',null,'real',0],['n','r','negative',0],
  ['i','r','intention',0],['c','i','conditional',0]]
const entities=['x','y','z'],traits=entities.flatMap((x,i)=>[[x,'type','cat'],
  [x,'color',i===0?'blue':'red'],[x,'name',x]])
const base={ticks:[0,1,2,3],asOf:2,frames,here:'r',entities,traits,mentions:[],closed:true}
const rows=[['r',1,'x'],['n',1,'y'],['i',2,'y'],['c',2,'z'],['r',3,'z']]
for(const m of range(32))for(const [here] of frames)for(const asOf of [1,2,3])for(const previous of [true,false]){
  const mentions=rows.filter((_,i)=>m&(1<<i))
  const p=dialogue({...base,here,mentions,asOf,previous,want:[['type','cat']]})
  const accessible=new Set()
  for(let h=here;h!==null;h=frames.find(([s])=>h===s)[1])accessible.add(h)
  const past=mentions.filter(([,t])=>t<=asOf)
  const visible=past.filter(([s])=>accessible.has(s))
  const t=Math.max(...visible.map(([,t])=>t))
  const candidates=[...new Set(visible.filter(([,u])=>!previous||u===t).map(([,,x])=>x))]
  same(p('Candidate'),candidates.map(x=>[x]))
  same(p('Actual'),past.filter(([s])=>s==='r').map(([,,x])=>[x]))
  same(p('Imagined'),past.filter(([s])=>s==='i'||s==='c').map(([s,,x])=>[x,s]))
  same(p('Refer'),candidates.length===1?[[candidates[0]]]:[])
  assert.equal(!!p('Ambiguous').length,candidates.length>1)
  assert.equal(!!p('Unresolved').length,candidates.length===0)
  const useful=['type','color','name'].map(a=>[a,new Set(traits.filter(([x,b])=>
    b===a&&candidates.includes(x)).map(([,,v])=>v)).size])
  same(p('Ask'),useful.filter(([,size])=>size>1).map(([a])=>[a]))
  same(p('Identifies'),useful.filter(([,size])=>size===candidates.length&&size>1).map(([a])=>[a]))
  stats.contexts++
}
// Le directeur, avec candidats actuels, provisoires ou absents.
for(const code of range(27)){
  const tag=i=>Math.floor(code/3**i)%3
  const actual=entities.filter((_,i)=>tag(i)===1),possible=entities.filter((_,i)=>tag(i)===2)
  const selected=actual.length?actual:possible
  const p=dialogue({...base,repair:true,traits:entities.map(x=>[x,'role','director']),
    want:[['role','director']],mentions:actual.map(x=>['r',1,x]),prototypes:possible})
  same(p('Actual'),actual.map(x=>[x]))
  same(p('Accommodate'),!actual.length&&possible.length===1?[[possible[0]]]:[])
  same(p('Refer'),actual.length===1?[[actual[0]]]:[])
  assert.equal(!!p('Conflict').length,!selected.length)
  assert.equal(!!p('Indistinct').length,selected.length>1)
  stats.repairs++
}
// Un fait futur, simultané ou situé dans une branche sœur ne doit rien filtrer.
const facts=[['r',1,'read'],['i',1,'read'],['c',1,'read'],['n',1,'read'],['r',3,'read'],['c',2,'read']]
for(const mask of range(64))for(const asOf of [1,3]){
  const p=dialogue({...base,asOf,needs:[['c',2,'read']],facts:facts.filter((_,i)=>mask&(1<<i))})
  const nearest=['c','i','r'].find((_,i)=>mask&(1<<(2-i)))
  same(p('Satisfied'),asOf>=2&&nearest?[[nearest,2,'read']]:[])
  same(p('Projected'),asOf>=2&&!nearest?[[2,'read']]:[])
  stats.projections++
}
const negated=dialogue({...base,needs:[['n',2,'read']],facts:[['n',2,'ceased']]})
same(negated('Projected'),[[2,'read']])
same(negated('Denied'),[['ceased']])
same(negated('Asserted'),[])
const filtered=dialogue({...base,facts:[['c',1,'read'],['c',2,'ceased']],needs:[['c',2,'read']]})
same(filtered('Projected'),[])
const concept={...base,entities:['unicorn'],traits:[],mentions:[['i',1,'unicorn']]}
same(dialogue(concept)('Actual'),[])
same(dialogue({...concept,mentions:[['r',1,'unicorn']]})('Actual'),[['unicorn']])
assert.throws(()=>dialogue({...base,closed:false}),/incomplet/)
assert.throws(()=>dialogue({...base,traits:[...traits,traits[0]]}),/trait/)
assert.throws(()=>dialogue({...base,here:'ghost'}),/inaccessible/)
console.log(JSON.stringify(stats))
