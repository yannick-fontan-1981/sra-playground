import test from 'node:test';
import assert from 'node:assert/strict';
import {compatible,durations,remaining,spans,horizon} from '../../src/gsa/quantized-reserve.mjs';
import {pullback} from '../../src/gsa/orbit-model.mjs';
import {requirements,completed} from '../../src/gsa/marked-orbits.mjs';
import {study,JointOrbits} from '../../src/gsa/joint-orbits.mjs';

test('reciprocal images require consensus on demanded slots, not on irrelevant positions',()=>{
  const v=[0,1,0,1,3],targets=new Map([[0,1],[3,3]]);
  const p=[1,0,2,4,3],r=[1,2,0,4,3],s=[2,0,1,4,3];
  const ops=[{id:'pair',law:[p,r]}];
  assert.equal(pullback(v,targets,ops,1).cost,1);
  assert.deepEqual(requirements({targets},ops,[{id:'pair'}]).src,[1,4]);
  ops[0].law.push(s);
  assert.equal(pullback(v,targets,ops,1).path,undefined);
  assert.equal(requirements({targets},ops,[{id:'pair'}]),undefined);
});
test('borrow a spare slot, shift a coupled pair and then return the protected token',()=>{
  const ops=[{id:'a',law:[[4,1,2,3,0]]},{id:'b',law:[[1,0,3,2,4]]}];
  const field={targets:new Map([[0,'x'],[3,'y']])},v=['x','z','y','k','r'];
  const p=pullback(v,field.targets,ops,4).path;
  assert.deepEqual(p.map(t=>t.id),['a','b','a']);
  const witness=requirements(field,ops,p);
  assert.deepEqual(witness.src,[0,2]);
  assert.deepEqual(witness.reserves,[{j:0,k:4,start:1,end:2,return:true}]);
  assert.equal(pullback(v,field.targets,ops.slice(1),18).path,undefined);
  assert.equal(completed(field,v),false);
});
test('different domains may charge on work, command, or neither and rounding is a hypothesis',()=>{
  assert.equal(remaining(17,30,5),15);
  assert.equal(remaining(17,30,5,Math.round),14);
  assert.equal(remaining(17,30,5,Math.ceil,10),10);
  let ns=durations(17);
  for(let t=1;t<18;t++){
    const actual=Math.round(17*(30-t)/30);
    assert.ok(spans(ns,17,t,Math.round).includes(actual));
    ns=compatible(ns,17,t,actual,Math.round);
  }
  assert.deepEqual(ns,[30]);
  assert.deepEqual(compatible(ns,17,17,17),[]);
  assert.equal(horizon(ns,17,50),13);
  assert.equal(horizon([],17,50),50);
});
test('an untested control cannot support a specific placement or an award',()=>{
  const m={values:[3,8,9],field:{targets:new Map([[0,8]])},ns:[20],time:3,units:10,models:new Map()};
  const t={id:1};
  assert.deepEqual(study(m,t).map(x=>x.relation),['conserved-occupants','effective-control']);
  m.models.set(1,[[1,0,2],[2,1,0]]);
  assert.ok(!study(m,t).some(q=>q.relation==='joint-completion'));
  m.models.set(1,[[1,0,2]]);
  const score=study(m,t).find(q=>q.relation==='joint-completion');
  assert.equal(score.expect,true);
  assert.equal(score.read(null,null,false),false);
});
test('restoration must match the frame and retain the law even when location is rewound',()=>{
  const lab=new JointOrbits(),m={history:[{hash:'h',time:1,v:[8,3]}],models:new Map([[0,[[1,0]]]]),time:2};
  assert.equal(lab.restore(m,{o:{frame_hash:'different'}},{host:'undo'}),false);
  assert.equal(lab.restore(m,{o:{frame_hash:'h'}},{host:'undo'}),true);
  assert.deepEqual(m.values,[8,3]);
  assert.equal(m.time,1);
  assert.equal(m.models.size,1);
});
import {disjointEffects} from '../../src/gsa/disjoint-effects.mjs';

test('distinct repeated values do not make a paired transfer unique, or authorize a partial search result',()=>{
  const a=['a','a','b','x','y'],b=['b','a','a','y','x'];
  const rings=[[0,1,2],[0,2],[3,4]];
  const laws=disjointEffects(a,b,rings);
  assert.equal(laws.length,2);
  for(const p of laws)assert.deepEqual(p.map(j=>a[j]),b);
  assert.deepEqual(disjointEffects(a,b,rings,1),[]);
  assert.deepEqual(disjointEffects(a,b,[[0,1],[2,3,4]]),[]);
  assert.deepEqual(disjointEffects([2,1,4],[1,2,4],[]),[[1,0,2]]);
});
import {inverse,opposite} from '../../src/gsa/marked-orbits.mjs';
import {conjecture} from '../../src/gsa/joint-orbits.mjs';

test('a symmetric control suggests an experiment, not a certified permutation',()=>{
  const glyph=(id,x,direction)=>({id,box:[x,4,x+3,6],key:[x+1,5],face:{axis:0,direction}});
  const a=glyph(1,9,-1),b=glyph(3,15,1),c=glyph(4,3,1);
  assert.equal(opposite(a,[a,b,c]),undefined);
  const m={controls:[a,b],models:new Map([[1,[[2,0,1]]]]),values:[3,7,9],
    units:9,time:0,ns:[],field:{targets:new Map([[2,3]])}};
  assert.deepEqual(inverse([2,0,1]),[1,2,0]);
  assert.deepEqual(conjecture(m,b),{from:1,p:[1,2,0]});
  assert.equal(m.models.has(3),false);
  const q=study(m,b).find(t=>t.relation==='operate-in-reverse');
  assert.deepEqual(q.expect,[7,9,3]);
  assert.notDeepEqual(q.read({values:[9,3,7]}),q.expect);
  m.models.set(3,[[2,0,1]]);
  assert.equal(conjecture(m,b),undefined);
});
