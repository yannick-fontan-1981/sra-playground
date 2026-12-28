import test from 'node:test';
import assert from 'node:assert/strict';
import {crossingLaws} from '../../src/gsa/factors/crossing-laws.mjs';

test('read the next visible disagreement before using a later control',()=>{
  const m=crossingLaws([0,4],[1,3],2),times=[];
  const seen=m.test([2,1],t=>{times.push(t);return [2+t,2-t]},3);
  assert.deepEqual(times,[1,2]);assert.deepEqual(seen.live,['pass']);
  assert.deepEqual(seen.wanted,[5,-1]);
  assert(!m.laws.includes('reverse'));
  assert.equal(crossingLaws([0,4],[1,3],0),undefined);
});
test('indistinguishable marks cannot establish which identity passed through',()=>{
  const m=crossingLaws([0,4],[1,3],2,{labeled:false});
  const q=m.test([1,2],t=>[2-t,2+t],3);
  assert.deepEqual(q.live,['pass','exchange']);
  assert.equal(m.test([1],()=>undefined,2).wanted,null);
  assert(m.test([1],()=>[1,7],2).contradiction);
});
test('a mixed mark may move, or the two participants may reverse independently',()=>{
  const m=crossingLaws([0,6],[2,5],4);
  assert.deepEqual(m.test([1],()=>[6],2).live,['rideA']);
  assert.deepEqual(m.test([1],()=>[2,5],2).live,['reverse']);
  assert.deepEqual(m.test([1],()=>[3,6],2).live,['exchange']);
});
