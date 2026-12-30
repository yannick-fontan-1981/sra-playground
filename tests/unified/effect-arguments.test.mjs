import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {EffectArguments,combineRankings,responseRegions} from '../../src/gsa/factors/effect-arguments.mjs';
import {menusFor} from '../../scripts/unified/effect-arguments.mjs';

const click=(x,y)=>({d:6,p:[x,y]});
const picture=(...list)=>{
  const rows=Array.from({length:13},()=>Array.from({length:18},()=>0));
  for(const [x,y,v]of list)rows[y][x]=v;
  return scan(rows);
};
const empty=picture(),first=picture([6,4,1]),offset=picture([6,4,1],[8,4,3]);
const distant=picture([6,4,1],[8,4,3],[11,8,1]);
function teach(){
  const memory=new EffectArguments();
  memory.observe(empty,click(2,4),first,false);
  memory.observe(first,click(8,4),offset,false);
  return memory;
}
test('two differently controlled signals can have the same translated use',()=>{
  const m=teach();
  m.observe(offset,click(2,4),distant,false);
  const t=m.offer(distant,[6]);
  assert.deepEqual(t.commands,[click(8,4)]);
  assert.deepEqual(t.direct,[click(11,8)]);
  // The click on the remote switch was itself a second observation.
  // It supports a weaker match through geometry alone.
  assert.deepEqual(t.effects,[click(13,8),click(5,8)]);
  assert.deepEqual(t.positive,t.effects);
  assert.deepEqual(m.offer(distant,[5]).effects,[]);
});
test('a direction can teach a point in a different operation domain',()=>{
  const m=teach();
  m.observe(offset,{d:1},distant,false);
  const t=m.offer(distant,[1,6]);
  assert.deepEqual(t.commands,[]);
  assert.deepEqual(t.effects,[click(13,8)]);
});
test('separate disconnected and differently replaced material even at image boundaries',()=>{
  const n=picture([17,0,1],[0,1,1],[1,1,1],[1,2,2],[2,3,2]);
  const t=responseRegions(empty,n);
  assert.equal(t.length,4);
  assert.deepEqual(t.map(x=>x.area),[2,1,1,1]);
  assert.equal(responseRegions(empty,n,{maxEdits:4}).length,0);
  assert.equal(responseRegions(empty,n,{patches:2}).length,2);
  assert.deepEqual(responseRegions(empty,empty),[]);
});
test('cut removes the proposed context, not the earlier observation',()=>{
  const m=teach();m.cut();
  assert.deepEqual(m.offer(offset,[6]).effects,[]);
  m.observe(offset,click(2,4),distant,false);
  assert.equal(m.lessons.length,1);
  assert.deepEqual(m.offer(distant,[6]).effects,[click(13,8)]);
  m.observe(distant,click(13,8),undefined,true);
  assert.equal(m.previous,undefined);
  assert.equal(m.lessons.length,2);
});
test('do not clip an address to an unrelated part of the scene',()=>{
  const m=teach(),edge=picture([6,4,1],[8,4,3],[17,8,1]);
  m.observe(offset,{d:1},edge,false);
  assert.equal(m.offer(edge,[6]).effects.length,0);
  assert.throws(()=>m.offer(edge,[6],{limit:-1}));
  assert.throws(()=>new EffectArguments({patches:0}));
});
test('an unchanged result is not a positive demonstration',()=>{
  const m=new EffectArguments();
  m.observe(empty,click(2,4),first,false);
  m.observe(first,click(8,4),first,false);
  const v=picture([6,4,1],[11,8,1]);
  m.observe(first,{d:1},v,false);
  assert.deepEqual(m.offer(v,[6]).positive,[]);
  assert.deepEqual(m.offer(v,[6]).effects,[click(13,8)]);
});
test('a region at another scale admits a proportional argument',()=>{
  const m=teach();
  const t=picture([6,4,1],[8,4,3],[10,8,2],[11,8,2],[10,9,2],[11,9,2]);
  m.observe(offset,{d:2},t,false);
  assert(m.offer(t,[6]).effects.some(c=>String(c.p)==='14,8'));
});
test('menus keep ordinary controls and use independent votes for shared arguments',()=>{
  const x=click(3,3),y=click(4,4),z=click(5,5),d={d:1};
  const combined=combineRankings([[x,y],[y,z]],2);
  assert.deepEqual(combined,[y,x]);
  const m=menusFor([d,x,z],{direct:[z],commands:[],effects:[y,x],positive:[x]},3);
  assert.deepEqual(m.effects,[d,y,x]);assert.deepEqual(m.commands,[d,x,z]);
  assert.equal(m.mixed.length,3);assert.deepEqual(m.mixed[0],d);
  assert.equal(m.both.length,3);
});
