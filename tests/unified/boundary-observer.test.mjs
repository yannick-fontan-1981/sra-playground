import test from 'node:test';
import assert from 'node:assert/strict';
import {monitor,snapshot,diff} from '../../scripts/unified/readiness/boundary-observer.mjs';

test('The observer keeps a bounded difference of the local inventories only',()=>{
  const a={credits:new Map(),memory:new Set(),world:{position:[10,20]},stats:{}};
  const m=monitor();
  a.memory.add(a.memory);
  Object.defineProperty(a,'courses',{get(){throw Error('do not run getters')}});
  m.entered(a);
  a.memory.add('transient witness');
  m.before(a);
  m.received(a,false);assert.equal(m.summary(),undefined);
  m.before(a);
  a.credits.set('secret note',1);
  m.received(a,true);assert.equal(m.summary(),undefined);
  a.memory.delete('transient witness');
  m.entered(a);
  const r=m.summary();
  assert.deepEqual(r.anticipated.changed,['memory']);
  assert.deepEqual(r.settled.changed,['credits']);
  assert.deepEqual(r.cleared.changed,['memory']);
  assert.deepEqual(r.residual.changed,['credits']);
  assert(!JSON.stringify(r).match(/secret|transient|position/));
  a.credits.clear();m.before(a);m.received(a,true);m.entered(a);
  assert.equal(m.summary(),r);assert.equal(r.measures,5);
});
test('Bounded comparison advertises missing structure even for identical snapshots',()=>{
  const a=snapshot({memory:new Set([1,2,3,4]),alphabet:{symbols:new WeakMap()}},2);
  const v=diff(a,a);
  assert.deepEqual(v.changed,[]);assert.deepEqual(v.uncertain,['alphabet','memory']);
});
