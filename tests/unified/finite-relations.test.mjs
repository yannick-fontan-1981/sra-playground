import assert from 'node:assert/strict';
import test from 'node:test';
import {derive,occupy,preimage} from '../../src/gsa/factors/finite-relations.mjs';
import {exercises,runCases} from '../../scripts/unified/widening-examples.mjs';

test('each reviewed relation has its own predicted contrast, without input mutation',()=>{
  const cases=exercises(),r=runCases(cases);
  assert.equal(r.cases,414);assert.equal(r.correct,414);assert.equal(r.confused,0);
  const bad=structuredClone(cases[0]);
  bad.expected.reverse();
  const mixed=runCases([bad]);
  assert.equal(mixed.correct,0);assert.equal(mixed.confused,2);
});
test('unobserved, rejected and zero have distinct consequences',()=>{
  assert.equal(derive('balance',[null],{changes:[]}),undefined);
  assert.deepEqual(derive('balance',[1],{lower:[1],changes:[[-1],[1]]}),[]);
  assert.deepEqual(derive('balance',[1],{lower:[0],changes:[[-1]]}),[0]);
  assert.deepEqual(derive('path',[0,1,2],{targets:[1],edges:[[0,1]]}),[1,0,-1]);
  assert.equal(derive('projection',[1,2],{matrix:[[2]]}),undefined);
  assert.equal(derive('phase',[0],{step:[1],period:[0]}),undefined);
  assert.throws(()=>derive('constructor',[],{}));
  assert.equal(derive('closure',[],{rules:[{forbid:[1],add:[0]}]}),undefined);
});
test('all preimages, observational ties and unknown candidates stay distinct',()=>{
  const r=preimage([0,1,2,3],[0],x=>x===3?undefined:[x%2]);
  assert.deepEqual(r,{known:[0,2],unresolved:[3]});
});
test('synchronous moves allow rotations, resolve conflicting arrivals and propagate denials',()=>{
  assert.deepEqual(occupy([1,2,3],{proposed:[3,1,2]}),[3,1,2]);
  assert.deepEqual(occupy([1,2,3,6],{proposed:[2,3,4,4]}),[1,2,3,6]);
  assert.deepEqual(occupy([0,1],{proposed:[2,2],merge:true}),[2,2]);
  assert.deepEqual(occupy([1,2,3],{proposed:[2,3,4],blocked:[4]}),[1,2,3]);
  assert.deepEqual(occupy([1,2,3],{proposed:[2,3,4]}),[2,3,4]);
});
test('movement agrees with a simultaneous fixed point on all proposals of four parties',()=>{
  const before=[0,1,2,3];
  for(let n=0;n<6**4;n++){
    const proposed=before.map(i=>Math.floor(n/6**i)%6);
    let next=proposed.slice();
    for(let i=0;i<before.length;i++)next=next.map((p,j)=>next.filter(t=>t===p).length>1?before[j]:p);
    assert.deepEqual(occupy(before,{proposed}),next);
  }
});
test('resource competition, shared eligibility and limits on held positions',()=>{
  assert.deepEqual(derive('cover',[0,0],{prices:[[1,null]]}),[-1]);
  assert.deepEqual(derive('cover',[],{prices:[]}),[0]);
  assert.deepEqual(derive('selection',[2],{actions:[1],toggle:true}),[1]);
  assert.deepEqual(derive('retention',[2],{steps:[{keep:[]},{keep:[2]}]}),[]);
});
