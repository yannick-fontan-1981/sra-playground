import assert from 'node:assert/strict';
import test from 'node:test';
import {InputOrders} from '../../src/gsa/factors/input-orders.mjs';

test('an accepted order and its inverse do not suffice for unrestricted exchange',()=>{
  const h=new InputOrders(),keys=[50,32,81,34];
  const next=()=>h.propose('turn',keys);
  h.record(next(),true);
  assert.deepEqual(next().ordered,keys.slice().reverse());
  h.record(next(),true);
  assert.equal(next().proof.orderMatters,null);
  for(let i=0;i<22;i++){assert(next().contrast);h.record(next(),true)}
  const p=next();
  assert(p.proof.covered&&!p.proof.orderMatters);
  assert(!p.contrast);
  assert(!h.propose('other',keys).contrast);
  assert.equal(h.propose('turn',[1,1]),undefined);
});
test('a refutation disables extrapolation and a conflict reopens order dependence',()=>{
  const h=new InputOrders(),next=()=>h.propose(1,[1,2,3]);
  const one=next();h.record(one,true);
  const two=next();h.record(two,false);
  assert(next().proof.orderMatters);
  assert(!next().contrast);
  assert.deepEqual(next().ordered,one.ordered);
  h.record(two,true);
  assert.equal(next().proof.orderMatters,null);
  assert(!next().contrast);
});
