import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {canonical,pairBank} from '../../scripts/unified/conditions-for-order.mjs';
import {swap,planOrders,learnFromTests,verdict} from '../../src/gsa/factors/order-conditions.mjs';

test('changing demonstration order does not reveal which action is desirable',()=>{
  const s=scan([[1,1],[1,2]]);
  const a={d:1},b={d:6,p:[1,1]},changes=[['one'],['two'],['both'],['neither']];
  const t=canonical(s,a,b,changes),other=canonical(s,b,a,swap(changes));
  assert.deepEqual(t,other);
  const find=pairBank([{items:[t]}]);
  assert.deepEqual(find(t.surveys[0])[0].effects[0],changes);
  assert.deepEqual(find(t.surveys[1])[0].effects[0],swap(changes));
  assert.throws(()=>canonical(s,a,a,changes));
});
test('an emergent condition can decide order despite never appearing on either single gesture',()=>{
  const rows=[[[],['x'],['joint'],[]],[[],['y'],[],['joint']]];
  const {questions,expected}=planOrders(rows);
  assert.equal(questions.length,1);const q=questions[0];assert.equal(q.need,'joint');
  assert.deepEqual(q.masks,[2,4]);assert.equal(q.indices.decision,1);
  assert.equal(verdict(q.masks).positive,0);
  assert.equal(verdict(learnFromTests(q,expected,[{j:1,facts:['x']}])).positive,2);
  assert.equal(verdict(learnFromTests(q,expected,[{j:1,facts:['y']}])).positive,4);
});
test('a shared absence is distinct from being unable to decide on order',()=>{
  assert.deepEqual(verdict([1,1]),{answer:1,positive:0});
  assert.deepEqual(verdict([2,4]),{answer:0,positive:0});
  assert.deepEqual(verdict([6,2]),{answer:2,positive:2});
});
