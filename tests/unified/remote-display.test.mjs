import test from 'node:test';
import assert from 'node:assert/strict';
import {turn,difference} from '../../src/gsa/symbolic-display.mjs';
import {effect,makeLexicon,residual,learnEffect,position} from '../../src/gsa/symbolic-transitions.mjs';
import {itinerary,step,prepare,now} from '../../src/gsa/display-route.mjs';

const face=(mask,paint=5)=>({mask,paint});
const source='211000001';
const station=(role,at,period=1,history=[at])=>({icon:role,role,first:0,period,history});
function board(size){
  const cells=Array.from({length:size},(_,i)=>i);
  return {cells,floorAt:new Set(cells),neighbors:i=>[null,null,null,i?i-1:null,i<size-1?i+1:null],
    current:{pos:0,face:face(source),quantity:size+2},rate:1,tick:0,acquired:0,used:0,full:size+2,
    line:{step:2},visits:new Map(),wall:new Set(),supply:new Map(),bands:new Map(),denied:new Set(),tools:[],
    goals:[{at:size-1,face:face(turn(source))}],lex:makeLexicon(),exceptions:new Set()};
}
test('a change of orientation is distinct from a new family or a new pigment',()=>{
  assert.deepEqual(residual(face(source),face(turn(source),9)),{shape:false,twist:1,paint:true});
  assert.equal(difference(source,'200101011'),undefined);
  const m=board(5),device=station('turn',2);
  learnEffect(m,device,face(source),face('200101011'),'proof-A');
  assert.equal(device.role,'shape');
  assert.equal(effect(m,device,face(turn(source))).mask,turn('200101011'));
  assert(!m.lex.shape.has(turn(source)));
  learnEffect(m,device,face(turn(source)),face('002100111'),'proof-B');
  assert.equal(effect(m,device,face(turn(source))).proof,'proof-B');
  assert.equal(effect(m,device,face(source)).proof,'proof-A');
});
test('a return can advance a symbol while expending resources',()=>{
  const m=board(6);
  m.tools=[station('turn',2)];
  m.goals[0].face.mask=turn(turn(source));
  prepare(m);
  m.current.quantity=6;
  assert.notEqual(itinerary(m,7)?.purpose,'fulfil');
  m.supply.set(3,1);
  const plan=itinerary(m,7);
  assert.equal(plan.purpose,'fulfil');
  let s=now(m);
  for(const d of plan.path)s=step(m,s,d).out;
  assert.deepEqual([s.p,s.acquired,s.used,s.time,s.mask],[5,1,1,7,turn(turn(source))]);
});
test('a strip implies a forced landing and a phase is evaluated at arrival',()=>{
  const m=board(6),t=station('turn',4,2,[4,5]);
  m.tools=[t];
  m.bands.set(1,4);
  assert.equal(position(t,12),4);
  assert.equal(position(t,15),5);
  prepare(m);
  const a=step(m,now(m),4);
  assert.deepEqual([a.contact,a.to,a.out.acquired,a.out.quantity],[1,5,1,7]);
  m.tools[0].history.reverse();
  assert.equal(step(m,now(m),4).out.acquired,0);
});
test('multiple demands are retained while a newly needed property changes',()=>{
  const m=board(6);
  m.goals.unshift({at:1,face:face(source)});
  m.tools=[station('turn',3)];
  prepare(m);
  const plan=itinerary(m,5);
  assert.equal(plan.purpose,'fulfil');
  let s=now(m);
  for(const d of plan.path)s=step(m,s,d).out;
  assert.equal(s.acquired,3);
  assert.notEqual(s.mask,m.goals[0].face.mask);
});
