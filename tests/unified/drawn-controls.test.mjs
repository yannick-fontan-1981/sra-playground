import test from 'node:test';
import assert from 'node:assert/strict';
import {transition,draw,lineOfFire,arrived,destination,effect} from '../../src/gsa/pattern-actions.mjs';
import {route,site} from '../../src/gsa/pattern-route.mjs';

const field=()=>{
  const w=20,h=18,s={x:3,y:5,n:4,d:4,open:0,taken:0,mask:0,target:0};
  return {w,h,s,land:new Int32Array(w*h),unit:4,gates:[],items:[],
    cards:[{effect:'jump',mask:9},{effect:'resize',mask:7}],pads:[0,1,2,3],
    stops:[{x:11,y:5,n:4,w:4},{x:5,y:11,n:4,w:4},{x:13,y:8,n:2,w:4}],
    goal:{x:15,y:5,w:4,h:4}};
};
test('toggling a mistake preserves other marks and avoids an accidental execution',()=>{
  const m=field(),s={...m.s,mask:13};
  m.cards.push({mask:5,effect:'fire'});
  assert.deepEqual(draw(m,13,m.cards[1]),[1,3]);
  assert.equal(transition(m,s,{i:1}).s.mask,15);
  assert.deepEqual(transition(m,transition(m,s,{i:1}).s,{i:1}).s,s);
  assert.deepEqual(draw(m,s.mask,m.cards[0]),[2]);
});
test('a confirmed transport depends on size, leaving other destinations intact',()=>{
  const m=field(),op={card:m.cards[0]};
  const a=effect(m,m.s,op);
  assert.deepEqual([a.x,a.y,a.d,a.target],[11,5,4,1]);
  const b=effect(m,{...a,n:2},op);
  assert.deepEqual([b.x,b.y,b.target],[14,9,1]);
  assert.equal(destination(m,{...b,n:4}),1);
});
test('the front needs the whole projectile channel and an open intermediate barrier',()=>{
  const m=field();
  m.gates.push({x:13,y:5,w:4,h:4});
  assert.equal(lineOfFire(m,m.s),0);
  m.land[6*m.w+9]=-1;
  assert.equal(lineOfFire(m,m.s),-1);
  m.land[6*m.w+9]=2;
  assert.equal(lineOfFire(m,m.s),-1);
  assert.equal(lineOfFire(m,{...m.s,open:2}),0);
});
test('the search counts individual clicks and revises just one contradictory pose',()=>{
  const m=field();
  for(let y=0;y<m.h;y++)m.land[y*m.w+8]=-1;
  assert.equal(route(m,2),undefined);
  const p=route(m,3);
  let s=m.s;
  for(const op of p.path)s=transition(m,s,op).s;
  assert.ok(arrived(m,s));
  m.failed=new Set([site(m.s,m.cards[0])]);
  assert.equal(route(m,3),undefined);
  assert.equal(route(m,4).path.length,4);
});
test('reorientation on a wall and pickup by a change in footprint are separate effects',()=>{
  const m=field();
  const s={...m.s,x:0,n:2};
  m.items.push({x:2,y:3,w:2,h:2});
  const a=effect(m,s,{d:3});
  assert.deepEqual(a,{...s,d:3});
  const b=effect(m,a,{card:m.cards[1]});
  assert.deepEqual([b.x,b.y,b.n,b.d,b.taken],[0,3,4,3,1]);
});
test('reception corrects a one-body offset if the entire mouth can be reached',()=>{
  const m=field();
  m.exit={x:15,y:4,w:5,h:6};
  const s={...m.s,x:11,y:1};
  m.land[1*m.w+15]=-1;
  assert.equal(arrived(m,effect(m,s,{d:4})),true);
  m.land[5*m.w+13]=-1;
  assert.equal(arrived(m,effect(m,s,{d:4})),false);
});
test('an obstacle may limit movement to half a stride',()=>{
  const m=field();
  m.land[6*m.w+9]=-1;
  assert.equal(effect(m,m.s,{d:4}).x,m.s.x+2);
});
