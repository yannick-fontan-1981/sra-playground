import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lexicalStep,inventory,PlanInventory} from '../../src/gsa/factors/plan-inventory.mjs';

const a={command:{d:1},route:[1,4],relation:'cross',utility:2};
const b={command:{d:6,p:[2,3]},route:[[2,3],1],relation:'probe',utility:1};
test('only explicit ordered plans and typed local coordinates can match',()=>{
  assert.equal(lexicalStep([2,3]),lexicalStep(b.command));
  for(const bad of [0,6,7,'1',{d:6},[1],[2,'3'],null])assert.equal(lexicalStep(bad),undefined);
  const offers=[a,{...a,route:[4,b.command]},b,{...a,route:[1,b.command]}];
  const r=inventory(a,offers).answer(b);
  assert.equal(r.chosen,false);assert.equal(r.expected,true);
  assert.equal(r.proposed.i,3);assert.equal(r.reverse.i,2);
  assert.equal(r.standalone.ranked,false);assert.equal(r.alternatives,2);
  assert(!inventory(a,offers.slice(0,3)).answer(b).proposed);
  assert.equal(inventory(a).answer({command:{d:4}}).chosen,true);
});
test('observers retain a bounded past only and reset before another episode',()=>{
  const spy=new PlanInventory(2);
  assert.deepEqual(spy.record(a,[a]),[]);
  const b1=spy.record(b,[b]);assert.equal(b1.length,1);
  const b2=spy.record(a,[a]);assert.equal(b2[0].chosen,true);
  assert.equal(b2[1].distinct,false);
  assert.equal(spy.record(a).length,2);
  spy.clear();assert.deepEqual(spy.record(a),[]);
  assert.throws(()=>new PlanInventory(0));
});
