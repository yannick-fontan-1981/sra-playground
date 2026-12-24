import test from 'node:test';
import assert from 'node:assert/strict';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import {compileWorld,revise,seek,simulate,explainWorld,identify} from '../../src/gsa/possible-world.mjs';

const model={
  entities:{pad:'instrument',gate:'passage',load:'resource'},
  initial:'charged.load',hidden:'ready.pad',objective:'open.gate',coherences:['C21','C28'],
  laws:[
    ['prime.pad','charged.load','ready.pad'],
    ['try.gate','ready.pad charged.load','open.gate !charged.load'],
    ['try.gate','!charged.load','failed.gate'],
  ],
};
const edit={rule:0,side:'effect',remove:'ready.pad'};

test('distinguish hidden mechanisms only by their public consequences',()=>{
  const w=compileWorld(model), other=compileWorld(revise(model,edit));
  assert.deepEqual(seek([w]).path,['prime.pad','try.gate']);
  const test=seek([w,other],'separate');
  assert.deepEqual(test.path,['prime.pad','try.gate']);
  assert(!JSON.stringify(test).includes('ready.pad'));
  assert.equal(seek([w,other]).status,'impossible');
  assert.equal(seek([w,other],'reach',1).status,'bounded');
  assert(!simulate(w,['prime.pad','try.gate']).state.has('failed.gate'));
  assert(simulate(w,['prime.pad','try.gate','try.gate']).state.has('failed.gate'));
  assert.deepEqual([...w.start],['charged.load']);
});

test('a latent change with no public or goal consequence is not a separating experiment',()=>{
  const spec={...model,laws:[model.laws[0],['try.gate','charged.load','open.gate']]};
  assert.equal(seek([compileWorld(spec),compileWorld(revise(spec,edit))],'separate').status,'impossible');
});

test('a model in the shared graph is not proof of any of its own transitions',()=>{
  const k=new Knowledge();
  const {claims,graph}=explainWorld(model,k,'shadow');
  assert.equal(claims.length,3);
  assert(claims.every(id=>k.status(id).state==='open'));
  assert(graph.edges.some(e=>e.relation==='requires'&&e.object==='shadow/relation/ready.pad'));
  assert(graph.edges.some(e=>e.relation==='establishes'&&e.object==='shadow/relation/ready.pad'));
  assert(!graph.edges.some(e=>e.source==='observation'));
});

test('learn a missing guard from paired outcomes and keep incompatible evidence',()=>{
  const rival=revise(model,{rule:1,side:'condition',remove:'ready.pad'});
  const records=[{steps:['try.gate'],observed:false},{steps:['prime.pad','try.gate'],observed:true}];
  const result=identify(rival,records);
  assert(result.edits.some(e=>e.rule===1&&e.add==='ready.pad'));
  assert.equal(identify(model,records).status,'compatible');
  assert.equal(identify(rival,[...records,{steps:['try.gate'],observed:true}]).status,'unexplained');
  assert.equal(identify({...rival,coherences:['C03']},records).status,'unexplained');
});

test('an ambiguous reversal is never counted as unique and consumed guards can be rediscovered',()=>{
  const x={...model,hidden:'ready.pad ready.load',laws:[
    ['prime.pad','','ready.pad ready.load'],['try.gate','','!ready.pad open.gate']]};
  const trials=[{steps:['try.gate'],observed:false},{steps:['prime.pad','try.gate'],observed:true}];
  const repairs=identify(x,trials);
  assert.equal(repairs.status,'ambiguous');
  assert(repairs.edits.some(e=>e.add==='ready.pad'));
  assert(repairs.edits.some(e=>e.add==='ready.load'));
});

test('unbound, contradictory and unrelated edits fail closed',()=>{
  assert.throws(()=>compileWorld({...model,objective:'open.missing'}),/Unbound/);
  assert.throws(()=>compileWorld({...model,coherences:['C99']}),/coherence/);
  assert.throws(()=>revise(model,{...edit,remove:'charged.load'}),/Missing premise/);
  const x=compileWorld({...model,laws:[...model.laws,['prime.pad','','!ready.pad']]});
  assert.throws(()=>x.next(x.start,'prime.pad'),/conflict/);
  assert.throws(()=>x.next(x.start,'other.pad'),/Unknown/);
});

test('an eroded prerequisite can be proposed even after a seemingly inert operation',()=>{
  const spec={...model,coherences:['C06','C21','C27'],hidden:'spent.pad',initial:'',
    laws:[['arm.pad','','ready.pad'],['touch.pad','ready.pad',''],
      ['try.gate','ready.pad !spent.pad','open.gate']]};
  const rows=[
    {steps:['arm.pad','try.gate'],observed:true},
    {steps:['arm.pad','touch.pad','arm.pad','try.gate'],observed:false},
    {steps:['touch.pad','arm.pad','try.gate'],observed:true},
  ];
  const found=identify(spec,rows);
  assert(found.edits.some(x=>x.rule===1&&x.side==='effect'&&x.add==='spent.pad'));
  assert.equal(identify(spec,rows,{interference:false}).status,'unexplained');
  assert.equal(identify({...spec,coherences:['C21']},rows).status,'unexplained');
});

test('the joint search retains independently useful goals and does not mix branches',()=>{
  const other=compileWorld({...model,laws:[
    ['prime.pad','charged.load','!charged.load !open.gate'],['try.gate','charged.load','open.gate']]});
  const w=compileWorld(model);
  assert.equal(seek([w,other]).status,'impossible');
  assert.deepEqual(seek([other]).path,['try.gate']);
  assert.deepEqual(seek([w]).path,['prime.pad','try.gate']);
});
