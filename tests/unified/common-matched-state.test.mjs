import assert from 'node:assert/strict';
import test from 'node:test';
import {carry,describeCarry} from '../../scripts/unified/matched-state.mjs';
import {digest} from '../../scripts/unified/harness.mjs';
const start=()=>({evidence:new Map(),credits:new Map()});
const before=()=>({...start(),other:1,continuity:{tag:'signal',d:4,contact:'object',h:[1,0],k:[2,0],
  goal:'mark',entry:{floor:[1],symbol:'entry'},floor:[3],restriction:{roles:2},episode:'observed'}});
const pick=(part,a=before())=>carry(a,start,{mode:'state',part});
test('disjoint entry and placement do not import a current plan',()=>{
  const a=before();a.path=[{d:2}];
  const base=pick('continuity',a);
  assert.deepEqual(base.continuity,a.continuity);
  assert.equal(base.other,undefined);assert.equal(base.path,undefined);
  assert.equal(pick('rest').continuity,undefined);
  assert.deepEqual(pick('entry').continuity,{entry:a.continuity.entry});
  assert(!pick('placement').continuity.entry);
  assert.equal(pick('entryMotion').continuity.goal,undefined);
  base.continuity.entry.floor.length=0;
  assert.equal(a.continuity.entry.floor.length,1);
  assert.throws(()=>pick('other'));
});
test('measures distinguish a missing condition from a missing floor',()=>{
  const reduced=describeCarry(pick('withoutFloor'),digest);
  assert.equal(reduced.tiles+reduced.entryTiles,0);
  assert(reduced.properties.includes('restriction'));
  const v=describeCarry(pick('withoutRestriction'),digest);
  assert.equal(v.tiles+v.entryTiles,2);
  assert(!v.properties.includes('restriction'));
  assert.notEqual(v.continuity,reduced.continuity);
});