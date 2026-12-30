import test from 'node:test';
import assert from 'node:assert/strict';
import {investigation,branch} from '../../src/gsa/factors/joint-experiments.mjs';
import {orbit} from '../../src/gsa/factors/input-orbit.mjs';
import {neighbours} from '../../src/gsa/factors/relation-neighbours.mjs';

const q=(results,cost=1)=>({results,cost});
test('a different follow-up question can isolate each of four worlds',()=>{
  const t=investigation(4,[q([0,0,1,1]),q([0,1,0,0]),q([1,1,0,1])],2);
  assert.equal(t.first,0);
  assert.deepEqual(t.paths,[{group:[0,1],second:1},{group:[2,3],second:2}]);
  assert.equal(t.initial.separated,4);
  assert.equal(t.fixed.separated,5);
  assert.equal(t.adaptive.separated,6);
  assert.equal(t.adaptive.identified,4);
});
test('uncertain observations, unavailable questions and reservations do not convict a law',()=>{
  const a=[q([0,null,1]),{...q([0,1,2]),available:false},{...q([0,1,2]),reserve:1}];
  assert.equal(investigation(3,a,1).first,undefined);
  assert.equal(investigation(3,a,2).first,2);
  assert.deepEqual(branch(a[0],undefined,[0,1,2]),{retained:[],unresolved:[0,1,2],refuted:[]});
  assert.deepEqual(branch(a[0],1,[0,1,2]),{retained:[2],unresolved:[1],refuted:[0]});
  assert.throws(()=>investigation(4,a,3));
});
test('a second test is allowed only if the relevant branch can pay for it and read it',()=>{
  const a=[q([0,0,1,1]),q([0,1,null,null]),q([null,null,0,1],2)];
  assert.equal(investigation(4,a,1).adaptive.identified,0);
  const t=investigation(4,a,2);
  assert.equal(t.adaptive.identified,2);
  assert(!t.shared);
  assert.equal(investigation(4,a,3).adaptive.identified,4);
});
test('finite closure and hitting a size or depth cap are separate outcomes',()=>{
  const a=[{values:[],law:{sets:[[1,2,3]]}}];
  const start=neighbours('collection',a,0).values;
  const run=(inputs,edits)=>orbit('collection',a,0,start,{inputs,edits});
  assert.equal(run(20,5).nodes.length,8);
  assert.equal(run(20,5).stop,'closed');
  assert.equal(run(4,5).stop,'count');
  assert.equal(run(20,1).stop,'depth');
  for(const [i,t]of run(20,5).nodes.entries())if(t.depth>1)assert(t.via<i);
});
