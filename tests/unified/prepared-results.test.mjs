import assert from 'node:assert/strict';
import test from 'node:test';
import {checkDistance,traceProject,contrasts} from '../../scripts/unified/prepared-results.mjs';
import {identify} from '../../src/gsa/factors/processes.mjs';

test('a proposed dependency and the competing first operators are both checkable',()=>{
  const p={states:8,operations:[
    {name:'create',gain:['ready']},{name:'receive',need:['ready'],lose:['ready'],delivers:true}],
    entry:{facts:[],remaining:2,depth:4,available:['create']}};
  checkDistance(p);
  p.operations[1].lose=[];
  assert.throws(()=>checkDistance(p));
  p.entry.depth=3;
  checkDistance(p);
  p.entry.available.push('receive');
  assert.throws(()=>checkDistance(p));
});

test('an observed credit does not attest an unobserved transfer',()=>{
  const ending={turn:0,agents:[3],mirrors:[2],crates:[],threats:[],bridges:[1]};
  const a={demand:{otherMechanism:true,sites:[3],inventory:1},preparation:{
    point:{from:0,to:3,units:[1]},length:1}};
  const e={proof:{cost:{},command:{d:5},project:{ending,legs:[{op:5,after:identify(ending)}],
    steps:[{d:5}]}},review:{credit:true}};
  const {evidence:v}=traceProject([e],0,a);
  assert.deepEqual(v.credits,[1]);
  assert.deepEqual(v.arrivals,[]);
  assert.equal(v.matching,1);
  assert.equal(v.exact,0);
  e.proof.project.legs[0].after='false';
  assert.throws(()=>traceProject([e],0,a));
});

test('keep interaction distinct from the advantage over the best separate component',()=>{
  const items=['population','prior','withoutcontact','model'].map((arm,i)=>({
    arm,origin:{code:'test'},result:{code:'test',steps:[],won:[1,3,2,5][i]}}));
  const [m]=contrasts({items});
  assert.equal(m.exclusive,2);
  assert.equal(m.interaction,1);
});