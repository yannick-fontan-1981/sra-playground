import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {extent,equivalences,consequenceSize} from '../../src/gsa/factors/consequence-size.mjs';
import {profile} from '../../scripts/unified/quantity-witnesses.mjs';

const scene=(x,y,ink=v=>v)=>scan(Array.from({length:7},(_,r)=>Array.from({length:9},(_,c)=>
  ink(c===x&&y===r?1:c===5&&r===3?2:0))));
test('separate area, support and diversity of observed differences',()=>{
  const a=scene(2,1),b=scene(4,3);
  const x=extent(a,b);assert.equal(x.pixels,2);assert.equal(x.box,9);
  assert.equal(x.span,4);assert.equal(x.pigments,2);assert.equal(x.transitions,2);
  assert.equal(x.moved,1);assert.equal(extent(a,a).box,0);
  assert.deepEqual(extent(scene(2,1,v=>6-v),scene(4,3,v=>6-v)),x);
});
test('coincident effects have one history before local differences split them',()=>{
  const x=equivalences([['a','b'],['b','a'],['c']]);assert.equal(x.a,x.b);assert.notEqual(x.a,x.c);
  const y=consequenceSize(scene(2,1),scene(3,2),{d:2},{d:4},['a','b','c','d'],x);
  assert.equal(y.quantity,4);assert.equal(y.merged,3);
});
test('reverse both operations and responses and reverse the preference',()=>{
  const s=scene(1,1),a=scene(4,3),b=scene(1,2),p={d:1},q={d:6,p:[4,3]};
  const x=profile(s,a,b,p,q,{}),y=profile(s,b,a,q,p,{});
  for(const k in x.scores)assert.equal(x.scores[k]+y.scores[k],0,k);
});
