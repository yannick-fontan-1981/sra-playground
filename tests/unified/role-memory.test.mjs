import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RoleMemory,gradient,rankGroups,scoreGroups} from '../../src/gsa/factors/role-memory.mjs';
import {dimensions} from '../../src/gsa/factors/recipient-model.mjs';
import {predict} from '../../scripts/unified/online-roles.mjs';
const options=[[[0,2],2],[[0,3],1]];
test('one observation changes the relative preference and leaves shared facts neutral',()=>{
  const memory=new RoleMemory();
  const before=scoreGroups(options,memory.acquired);
  assert.deepEqual(before,[0,0]);
  assert.deepEqual(rankGroups(options,before,1),{ahead:0,tied:3});
  memory.observe(options,1);
  assert.equal(memory.acquired[0],0);
  assert(memory.acquired[3]>0&&memory.acquired[2]<0);
  assert.deepEqual(rankGroups(options,scoreGroups(options,memory.acquired),0),{ahead:1,tied:2});
  assert.equal(memory.committed[3],0);
  memory.credit();assert(memory.committed[3]>0);assert.equal(memory.level[3],0);
  const kept=memory.committed[3];memory.observe(options,0);
  assert.equal(memory.committed[3],kept);
});
test('a missing operation adds no evidence and repeated equal descriptions keep their multiplicity',()=>{
  const memory=new RoleMemory();memory.observe(options,-1);
  assert.equal(memory.acquired[3],0);
  const g=gradient(options,[0,0],1);
  assert(Math.abs(g.get(3)-2/3)<1e-8);
  assert.equal(gradient([options[0]],[0],0).size,0);
  assert.throws(()=>gradient(options,[NaN,0],1));
});
test('the current answer and future credit cannot change an earlier ranking',()=>{
  const event=issued=>({i:1,options,receipt:{issued,reason:'known'}});
  const run=tail=>predict([event(0),event(1),...tail],new Float64Array(dimensions),{step:1},()=>.8);
  const a=run([event(0)]),b=run([{credit:true},event(1)]);
  assert.deepEqual(a.slice(0,2),b.slice(0,2));
  assert.equal(a[0].ranks.local.tied,3);
  assert.equal(a[1].ranks.local.ahead,2);
  assert.equal(b[1].ranks.committed.tied,3);
  assert.equal(b[2].ranks.current.tied,3);
});
