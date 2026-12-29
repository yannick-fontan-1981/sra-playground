import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {transduce,inferWord} from '../../src/gsa/factors/equations.mjs';
import {complete} from '../../src/gsa/factors/synthesis.mjs';
import {parses,wholeWord,typed,substituteStage,separateCosts,symmetry,witness,compatiblePhases,priceWitness}
  from '../../src/gsa/factors/table-trials.mjs';

const read=i=>Array.from(['a','u','b','v','ab','w','uv','z','w','p','uv','z'][i]);
const route=[{x:'input',y:'middle',edges:[[0,1],[2,3],[4,5]]},
  {x:'middle',y:'output',edges:[[6,7]]}];
const input=['a','b'];
test('W201 M · the same two symbols can be read as one or two input units',()=>{
  const r=parses(input,route,read,transduce);
  assert(!r.cut);assert.deepEqual(r.trials.map(t=>t.boundaries),[[[0,0],[1,1]],[[0,0]]]);
  assert.deepEqual(r.trials.map(t=>t.intermediate),[['u','v'],['w']]);
});
test('W201 P · reject local parses without a complete downstream continuation',()=>{
  const full=wholeWord(parses(input,route,read,transduce),['z']);
  assert.deepEqual(full,{accept:[0],reject:[1],ambiguous:false});
  assert.equal(wholeWord(parses(input,route,read,transduce,1),['z']),undefined);
});
test('W202 M · compare typed interfaces separately from word lengths',()=>{
  const t=typed(route,read);
  assert(t.every(t=>t.connected));assert.deepEqual(t[1].lengths,[[2,1]]);
  assert(!typed(route.with(1,{...route[1],x:'other'}),read)[1].connected);
});
test('W202 P · require a valid replacement then remove only full measured periods',()=>{
  const compatible={...route[1],edges:[[10,11]]};
  assert.deepEqual(substituteStage(input,route,1,compatible,read,transduce),[['z']]);
  assert(!substituteStage(input,route,1,{...compatible,x:'other'},read,transduce));
  const cycles=[{transient:1,period:3},{transient:0,period:2}];
  assert.deepEqual(separateCosts(cycles,14,5),{execution:14,discovery:5,reduced:2,equivalent:true,oneLess:false});
});
const tables=[[['a','a'],['a'],['k']],[['b','b'],['b'],['k']],[['c','c'],['c'],['k']]];
test('W203 M · equal slots can be invariant while every assigned name changes',()=>{
  const t=symmetry(tables);
  assert.equal(t.columns.length,3);assert.equal(t.equal.length,3);
  assert.deepEqual(t.equal[0],[[0,0],[0,1]]);
});
test('W203 P · both directions restrict the remaining witness without naming a unique input',()=>{
  const t=witness(tables,[true,false,true]);
  assert.equal(t.forward,3);assert.equal(t.reverse,2);
  assert.deepEqual(t.query,{slot:[0,0],partitions:2});
  assert.equal(witness([tables[0]],[true]).query,undefined);
});
const item=(str,cost)=>({word:Array.from(str),cost});
const domains=[[item('ab',1),item('bc',2)],[item('zz',0),item('xx',1)]];
const offers=[[item('ab',1),item('zz',0)],[item('ac',0),item('zz',0)],[item('bc',2),item('xx',1)]];
test('W204 M · individually observed symbols can form an unattainable coupled phase',()=>{
  assert(compatiblePhases(offers[0],domains));
  assert(!compatiblePhases(offers[1],domains));
});
test('W204 P · a higher edit cost can be cheaper after accounting for the visit route',()=>{
  assert.deepEqual(priceWitness(offers,domains).map(t=>t.i),[0,2]);
  const route=a=>a[0].word[0]==='b'?1:6;
  const costs=priceWitness(offers,domains,route);
  assert.deepEqual(costs.map(t=>t.i),[2,0]);
  assert.deepEqual(costs[0],{i:2,edits:3,travel:1,total:4});
});
const word=(kind,name)=>({kind,members:[...name].map(mark=>({mark}))});
test('a change within the same alphabet can unlock a later typed translation',()=>{
  const sample={words:[word('alpha','a'),word('alpha','b'),word('alpha','b'),
    word('beta','z'),word('alpha','aa'),word('beta','??')],links:[[0,1],[2,3]]};
  const original=configuration('factoredtapetrials');
  assert.deepEqual(configuration('factoredtabletrialswithouttabletrials'),original);
  assert(!inferWord(sample,'mark',4,5,original));
  const r=inferWord(sample,'mark',4,5,configuration('factoredtabletrials'));
  assert.deepEqual(r.desired,['z','z']);assert(r.study.repeatedType);
  assert.deepEqual(r.visits.map(t=>t.length),[2,2]);
  assert(!inferWord(sample,'mark',4,5,{tableTrials:true,noCompose:true}));
});
test('the joint assignment exposes competing internal names without changing the proven output',()=>{
  const problem={words:[word('a','x'),word('b','0'),word('b','0'),word('c','y'),word('a','x'),word('c','y')],
    links:[[0,1],[2,3]],question:[4,5]};
  const options=['x','01','01','y','x','y'].map(str=>Array.from(str).map(item));
  const answer=complete(problem,options,{tableTrials:true,price:a=>a[1].word[0]==='0'?4:0});
  assert.equal(answer.cost,2);assert.equal(answer.study.contrast.reverse,2);
  assert.equal(answer.study.contrast.query.partitions,2);assert.deepEqual(answer.study.offers.map(t=>t.total),[2,4]);
  assert.deepEqual(answer.study.segmentation.accept,[0]);
});
