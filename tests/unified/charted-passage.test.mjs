import test from 'node:test';
import assert from 'node:assert/strict';
import {link} from '../../src/gsa/room-atlas.mjs';
import {atlas,keys,journey,traverse,reconcile,role} from '../../src/gsa/room-journey.mjs';
import {unexplainedOpenings} from '../../src/gsa/charted-passage.mjs';
const world=(pickup='1,-1')=>{
  const sites=new Map([['0,0',7],['1,0',null],['2,0',7],[pickup,3]].map(([key,hue])=>[key,{key,hue}]));
  const map={pos:'0,0',sites,gates:[{a:'1,0',b:'2,0',ink:3}]};
  return atlas({dots:Array(12),view:{map,left:12,bag:[],exits:['wall','wall','wall','free']}});
};
test('entry, pickup and conversion are separate events even at a single location',()=>{
  const m=world('1,0');
  const a=traverse(m,m.s,4);
  assert.equal(a.event,'obtain');assert.deepEqual(keys(a.s),[3]);
  assert.equal(a.s.opened.size,0);
  const b=traverse(m,a.s,4);
  assert.equal(b.event,'locked');assert.deepEqual(keys(b.s),[3]);
  const c=traverse(m,traverse(m,b.s,3).s,4);
  assert.equal(c.event,'exchange');assert.deepEqual(keys(c.s),[]);
  assert.deepEqual(journey(m,m.s,6).steps,[4,3,4,4]);
});
test('observing a drawing cannot duplicate consumed resources or relock a door',()=>{
  const m=world();
  assert.deepEqual(journey(m,m.s,7).steps,[4,1,2,4]);
  for(const d of [4,1,2])m.s=traverse(m,m.s,d).s;
  const returned=traverse(m,m.s,3);
  assert(reconcile(m,returned,{...m.view,left:8}));
  assert(m.s.opened.has(link('1,0','2,0')));
  assert(m.s.taken.has('1,-1'));
  const revisit=traverse(m,traverse(m,m.s,4).s,1);
  assert.deepEqual(keys(revisit.s),[]);
  assert.deepEqual(journey(m,m.s,2).steps,[4,4]);
});
test('an unknown exit is evidence that the current drawing is partial',()=>{
  const m=world();
  assert.deepEqual(unexplainedOpenings(m),[]);
  const t=traverse(m,m.s,4);
  assert(reconcile(m,t,{left:11,bag:[],exits:['free','free','free',3]}));
  assert.deepEqual(unexplainedOpenings(m),[link('1,0','1,1')]);
  assert.equal(role(m,'1,1'),'unmapped');
  assert.equal(m.doors.values().next().value.side,'1,0');
});
test('two equal keys in inventory, one exchange and a still-locked alternative',()=>{
  const m=world();
  const name=link('1,0','1,1');
  m.doors.set(name,{name,a:'1,0',b:'1,1',ink:3});
  const s={...m.s,stock:new Map([[3,2]])};
  const a=traverse(m,s,4);
  assert.equal(a.s.opened.size,1);
  assert.equal(a.s.stock.get(3),1);
  assert.deepEqual(keys(s),keys(a.s));
  assert.equal(s.stock.get(3),2);
});
test('a blocked direction at zero postpones restoration, a landmark is still reachable on the last step',()=>{
  const m=world(),last={...m.s,left:1};
  const a=traverse(m,last,1);
  assert.equal(a.s.left,0);assert.equal(a.event,'wall');
  const b=traverse(m,a.s,4);
  assert.equal(b.s.left,m.dots.length);assert.equal(b.s.pos,m.s.pos);
  assert.equal(traverse(m,last,4).event,'exhausted');
  const s={...last,pos:'1,0',opened:new Set([...m.doors.keys()])};
  const t=traverse(m,s,4);
  assert.equal(t.event,'landmark');
  assert(reconcile(m,t,m.view));
  assert.equal(m.dangers.size,0);
  assert.equal(role(m,'2,0'),'landmark');
});
