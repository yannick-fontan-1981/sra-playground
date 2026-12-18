import assert from 'node:assert/strict'
import {seq,rows,event,history} from './juge-gi03.mjs'
import {inspect,training} from './sources-gi05.mjs'
import {revise} from './preuves-gi05.mjs'

const ids=['a','b','c','d'],doc=(id,game,uses=[],claims=[id],need=[])=>event(id,{},{
  artifact:{raw:!uses.length,game,family:game==='other'?'open':'held',uses,claims,need}})
let filters=0
for(const mask of seq(64)){
  let bit=0
  const parents=ids.map((x,i)=>ids.slice(0,i).filter(()=>mask>>bit++&1))
  function trace(x){
    const ps=parents[ids.indexOf(x)]
    return new Set([x,...ps.flatMap(y=>[...trace(y)])])
  }
  const all=ids.map(x=>[...trace(x)])
  const roots=all.map(xs=>xs.filter(x=>!parents[ids.indexOf(x)].length))
  for(const target of ids){
    const view=history(ids.map((x,i)=>doc(x,x===target?'target':'other',parents[i])))
    const p=inspect(view,{games:['target']})
    rows(p,'Admit',ids.filter((x,i)=>!all[i].includes(target)).map(x=>[x]))
    rows(p,'Leaf',roots.flatMap((xs,i)=>xs.map(y=>[ids[i],y])))
    rows(p,'Shared',ids.flatMap((x,i)=>ids.flatMap((y,j)=>
      roots[i].filter(z=>roots[j].includes(z)).map(z=>[x,y,z]))))
    filters++
  }
}

const records=[doc('level','target'),doc('retry','other',['level']),doc('copy','other',['retry']),
  doc('cousin','variant'),doc('base','other'),doc('mixed','other',['copy','base'],['leak']),
  doc('foreign','other',['base'],['same']),doc('alternate','target',[],['same']),
  doc('proxy','other',['cousin'],['variantFact'])]
const view=history(records)
const policy={families:['held']}
assert(inspect(view,policy)('Trace').some(([i,x,v,s,l,t])=>
  i==='mixed'&&x==='level'&&v==='v'&&s==='a'&&l==='local'&&t===0))
const clean=training(view,policy)
assert.deepEqual(clean,training(history([records[4],records[6]]),policy))
const theory={facts:['base','same','leak','variantFact','goal'],rules:[['gain','goal',['same','leak']]]}
rows(revise(view,policy,theory),'True',[['base'],['same']])
rows(revise(view,policy,theory),'Leaf',[['base','base'],['same','base']])
rows(inspect(view,{games:['target']}),'Admit',[['base'],['cousin'],['proxy'],['foreign']])
const graph=history([doc('a','other'),doc('b','other'),doc('c','other'),doc('d','other',['a','b']),
  doc('e','other',['b']),doc('f','other',['a','g']),doc('g','other',['f']),doc('h','other',['missing'])])
for(const mask of seq(4)){
  const p=inspect(graph,{separate:['a','b'].flatMap((x,i)=>mask>>i&1?[[x,'c']]:[])})
  const has=(r,x,y)=>p(r).some(([i,j])=>i===x&&j===y)
  assert.equal(has('Independent','d','c'),mask===3)
  assert.equal(has('Unknown','d','c'),mask!==3)
  assert(has('Overlap','d','e'))
  assert(!has('Independent','d','e'))
  assert(has('Unknown','f','c'))
  rows(p,'Unverified',[['f'],['g'],['h']])
}
const cold=doc('cold','other',[],['cold'],[['mode','ice']])
const v=history([cold,doc('rule','other',['cold'],['slide'])])
const mode={context:[['mode','ice']]}
const saved=training(v,mode)
assert.equal(saved.Train.length,2)
assert.deepEqual(training(v,{}),{Train:[],Support:[]})
assert.deepEqual(training(v,mode),saved)
const delayed=history([doc('derived','other',['late']),{...cold,id:'late',revision:4}],{asOf:3})
rows(inspect(delayed,mode),'Admit',[])
assert.throws(()=>inspect(graph,{separate:[['a','a']]}),/réflexive/)
console.log(JSON.stringify({filters,attestations:4,family:records.length}))
