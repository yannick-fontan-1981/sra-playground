import test from 'node:test';
import assert from 'node:assert/strict';
import {geometry,contacts,intersects,onTrace} from '../../src/gsa/trace-mechanics.mjs';
import {solution,movement,fulfilled,outcomes} from '../../src/gsa/trace-cover.mjs';
import {focusPoint,refresh,traceField} from '../../src/gsa/trace-field.mjs';
import {clearView,predictions} from '../../src/gsa/trace-observe.mjs';

function setup(parts){
  return {unit:3,w:48,h:48,s:{parts,focus:0},blocks:[],sources:[],marks:[]};
}
const rect={kind:'rect',x:18,y:15,w:12,h:12,ink:5};
const cross={kind:'cross',x:15,y:18,row:18,col:15,w:9,h:9,ink:7};
test('a stop on one stroke changes its offset without moving the selection to the intersection',()=>{
  const m=setup([cross]);
  m.blocks=[{x:18,y:12,w:4,h:3}];
  const b=geometry(m,cross,4);
  assert.equal(b.col,15);
  assert.deepEqual(focusPoint(b),[18,18]);
  assert.ok(onTrace(b,{x:15,y:9}));
  assert.ok(!onTrace(b,{x:18,y:9}));
  assert.equal(geometry(m,b,3).col,12);
});
test('an arm can leave a stop, a frame can exchange width and height',()=>{
  const m=setup([rect]);
  m.blocks.push({x:15,y:17,w:2,h:6});
  const b=geometry(m,rect,3),c=geometry(m,b,3);
  assert.deepEqual([b.w,b.h,b.x,b.y],[9,15,18,12]);
  assert.deepEqual([c.w,c.h,c.x,c.y],[6,18,18,12]);
  assert.equal(c.w+c.h,rect.w+rect.h);
  assert.equal(geometry(m,c,4).x,c.x+m.unit);
});
test('two handedness hypotheses survive until a half-step is visible',()=>{
  const m=setup([rect]);
  assert.equal(predictions(m,1).length,1);
  m.blocks.push({x:21,y:12,w:3,h:2});
  const p=predictions(m,1);
  assert.equal(p.length,2);
  assert.notEqual(p[0].point[0],p[1].point[0]);
  m.reverse=true;
  assert.deepEqual(predictions(m,1),p.slice(1));
});
test('a diagonal stroke is narrower than its envelope',()=>{
  const r={x:14,y:16,w:4,h:2};
  assert.ok(!intersects([9,9,14,14],r));
  assert.ok(intersects([25,25,5,5],r));
  assert.ok(!intersects([5,5,25,25],{x:10,y:15,w:3,h:4}));
});
test('an ambiguous palette is not assigned a hard-coded colour order',()=>{
  const m=setup([cross]);
  m.sources=[{x:10,y:16,w:4,h:4,colour:1},{x:18,y:18,w:4,h:4,colour:2}];
  assert.equal(contacts(m,cross).length,2);
  assert.equal(movement(m,cross,4),undefined);
  assert.deepEqual(outcomes(m,cross,4).map(a=>a.ink),[1,2]);
  assert.equal(movement(m,{...cross,ink:2},4).ink,1);
  m.sources.reverse();
  assert.equal(movement(m,{...cross,ink:2},4).ink,1);
});
test('a compact assignment can require one contributor to pass several markers',()=>{
  const m=setup([cross,{...cross,ink:2,x:30,col:30}]);
  m.marks=[{x:6,y:12,ink:7},{x:24,y:12,ink:7},{x:30,y:27,ink:2}];
  const p=solution(m,9);
  assert.equal(p.cost,2);
  const parts=m.s.parts.map((a,i)=>p.legs[i].actions.reduce((b,d)=>movement(m,b,d),a));
  assert.ok(fulfilled(m,{parts}));
});
test('a covered spot remains a question until all of its rim is visible',()=>{
  const m=setup([cross]);m.outline=8;
  m.marks=[{x:18,y:18}];
  assert.ok([1,2].includes(clearView(m)));
  const g=Array.from({length:32},()=>Array(32).fill(8));
  g[18][18]=2;g[18][19]=7;
  assert.equal(refresh(m,g),false);
  g[18][19]=8;
  assert.ok(refresh(m,g));
  assert.equal(m.marks[0].ink,2);
});
test('a background margin alone cannot identify the gauge',()=>{
  const rows=Array.from({length:40},()=>Array(40).fill(9));
  rows[15][15]=2;
  assert.equal(traceField(rows),undefined);
});
