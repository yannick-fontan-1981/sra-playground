import test from 'node:test';
import assert from 'node:assert/strict';
import {Q,situated,emergence,advance,initialize,refresh,copy,linked} from '../../src/gsa/ballistic-links.mjs';
import {execute,aim,grasp} from '../../src/gsa/ballistic-controls.mjs';
import {underlying} from '../../src/gsa/aperture-evidence.mjs';

const layout=()=>{
  const w=36,hi=41,solid=new Uint8Array(w*hi);
  solid.fill(1,w*36);
  return {w,lo:0,hi,solid,screen:solid.slice(),loads:[],dot:11,
    plates:[],doors:[],pits:[],goal:{x:1,b:3,y:3,bottom:5},
    player:{x:8,y:34,face:1,slot:0},
    panels:[{x:8,y:36,dx:0,dy:-1,span:8},{x:28,y:8,dx:-1,dy:0,span:8}]};
};
test('directed frames preserve speed and the offset, a narrow exit rejects the same motion',()=>{
  const m=layout(),[a,b]=m.panels;
  const t={...situated(9,34,true),vx:43,vy:231};
  const out=emergence(t,a,b);
  assert.equal(out.y,9*Q);
  assert.equal(out.vx,-231);assert.equal(out.vy,43);
  assert.equal(Math.hypot(out.vx,out.vy),Math.hypot(t.vx,t.vy));
  assert(!emergence(t,a,{...b,span:4}));
  assert(!emergence({...t,vy:-50},a,b));
});
test('grasp, sight and body contact need different evidence for the same obstacle',()=>{
  const m=layout();
  m.loads.push([13,34]);
  const s=initialize(m),p=m.panels[1];
  for(let y=0;y<36;y++)m.solid[y*m.w+10]=1;
  assert(aim(m,s,p));assert(!grasp(m,s));
  m.screen.set(m.solid);
  assert(!aim(m,s,p));
  advance(m,s,4);
  assert(s.bodies[0].x<=8.5*Q);
});
test('changing a selector does not move a body or evict the other endpoint',()=>{
  const m=layout(),s=initialize(m);
  const first=execute(m,s,{index:1}).s;
  const second=execute(m,first,{slot:1}).s;
  assert.deepEqual(second.bodies,s.bodies);
  const other=execute(m,second,{index:1});
  assert.equal(other.event,'occupied');assert(!linked(other.s));
  assert.deepEqual(other.s.endpoint,[1,-1]);
});
test('opening a pressure gate can expose a second barrier, occupation maintains a former opening only',()=>{
  const m=layout(),a={x:7,b:10,y:27,bottom:36,open:false,requires:[0]};
  m.plates=[{x:14,b:19,y:36}];m.doors=[a];
  const s=initialize(m);
  assert(!s.open[0]);s.open[0]=true;
  refresh(m,s);assert(s.open[0]);
  const g=Array.from({length:m.hi},()=>Array(m.w).fill(0));
  g[28][8]=g[31][9]=m.dot;
  assert(!underlying(m,{services:[[],[false]],g}));
  assert(underlying(m,{services:[[],[true]],g}));
  assert(m.solid[29*m.w+9]);assert(!m.screen[29*m.w+9]);
  s.bodies[0].x=24*Q;refresh(m,s);assert(!s.open[0]);
});
test('a held load does not press its old plate, but a free load can replace the walker',()=>{
  const m=layout();
  m.loads.push([12,34]);m.plates=[{x:11,b:14,y:36}];
  const s=initialize(m);
  assert.deepEqual(s.pressed,[true]);
  const a=execute(m,s,{grip:true});
  assert.deepEqual(a.s.pressed,[false]);
  const b=copy(a.s);
  b.bodies[0].x=12*Q;refresh(m,b);assert(b.pressed[0]);
  const c=execute(m,b,{grip:true});
  assert.equal(c.event,'deposit');assert.equal(c.s.bodies[0].y,31*Q);
  assert(c.s.pressed[0]);assert.equal(c.s.holding,-1);
});
test('release in flight preserves lateral inertia through automatic settling',()=>{
  const m=layout();
  m.loads.push([12,34]);
  const s=initialize(m);s.holding=1;
  s.bodies[0]={...situated(16,19,true),vx:-160,vy:190,ground:false};
  const a=execute(m,s,{grip:true});
  assert(a.s.ticks>1);
  assert.equal(a.s.bodies[1].x,16*Q);assert(a.s.bodies[1].ground);
  assert(a.s.bodies[0].x<13*Q);
});
