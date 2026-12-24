import {test} from 'node:test';
import assert from 'node:assert/strict';
import {startStudy,observeClocks,observeDangers,windowAt,scheduleRisk,step} from '../../src/gsa/passage-clocks.mjs';
import {appointments,TimedReception} from '../../src/gsa/timed-reception.mjs';
import {field} from '../../src/gsa/veiled-field.mjs';

const example=()=>startStudy({w:7,h:5,start:29,blocked:new Set([14]),hidden:new Set([16,17,18]),
  docks:new Map([[20,0],[27,1]]),forbidden:new Set([1]),clocks:[0,1,2,3],
  requests:[{candidates:new Set([9])}],first:{moves:[{q:15,id:0,hue:9}],active:[20],
    levers:[],done:[false],dangers:[8]}});

test('An edge hit can wait while a moving silhouette keeps its own cadence',()=>{
  const m=example(),t=m.tracks[0];
  assert.equal(step(m,15,3),15);
  assert.equal(step(m,20,4),20);
  assert.equal(windowAt(m,t,1).due,5);
  m.time=1;observeClocks(m,m.first);
  assert.equal(windowAt(m,t,1).due,10);
  m.time=2;observeClocks(m,{...m.first,moves:[]});
  assert.equal(windowAt(m,t,4).stride,2);
  assert.equal(windowAt(m,t,4).q,17);
  m.time=11;observeClocks(m,m.first);
  assert.equal(windowAt(m,t,12).duration,11);
  assert.equal(windowAt(m,t,12).due,22);
  assert.equal(m.pos,m.start);
});
test('Look ahead on an exposed moving lane and exclude dormant cups and stop marks',()=>{
  const m=example();m.time=1;
  observeDangers(m,{dangers:[9]});
  const risk=scheduleRisk(m);
  assert(risk(10,1)>0);
  assert.equal(risk(1,1),Infinity);
  assert.equal(risk(27,1),Infinity);
  assert.equal(risk(20,1),0);
  m.exclusions.add('19,2');
  assert.equal(scheduleRisk(m)(19,1),Infinity);
  assert(Number.isFinite(scheduleRisk(m)(19,2)));
});
test('An unserved cup invites a bounded wait, a prior acquisition cancels the wait',()=>{
  const m=example();m.pos=20;
  assert.equal(appointments(m,5)[0].hold,true);
  observeClocks(m,{...m.first,done:[true]});
  assert.equal(appointments(m,5).length,0);
  assert(m.served.has(20));
});
test('An unlit scene with a mobile obstruction first proposes an enabling contact',()=>{
  const m=example();m.active=[];m.lever=31;
  assert.equal(appointments(m,5)[0].p,31);
  assert.equal(appointments(m,5)[0].id,-1);
});
test('A destructive collision changes future choices even after exact Undo',()=>{
  const p=new TimedReception(),m=example();
  m.expected={time:1,p:30,t:{}};
  const b={o:{frame_hash:'before'}};
  const e=p.revise(m,b,{}, {canUndo:true},false,true,{phase:0,carriers:[29],done:[false]},[]);
  assert.equal(e.back,1);
  assert(!p.restore(m,{o:{frame_hash:'other'}},{host:'undo'}));
  assert(p.restore(m,b,{host:'undo'}));
  assert.equal(scheduleRisk(m)(30,1),Infinity);
});
test('A rerouting contact reopens a passage, Undo restores both prohibitions and role',()=>{
  const p=new TimedReception(),m=example();
  m.active=[];m.lever=30;m.forbidden.add(16);
  m.expected={time:1,p:30,t:{change:'engage'}};
  const b={o:{frame_hash:'before'}};
  p.revise(m,b,{}, {},false,true,{...m.first,phase:1,carriers:[30],marked:[1]},[]);
  assert.equal(scheduleRisk(m)(16,1),0);
  assert(p.restore(m,b,{host:'undo'}));
  assert.equal(m.lever,30);
  assert.equal(scheduleRisk(m)(16,1),Infinity);
});
test('A plain grid offers no evidence of requests or timers',()=>{
  assert.equal(field(Array.from({length:64},()=>Array(64).fill(2))),undefined);
});
