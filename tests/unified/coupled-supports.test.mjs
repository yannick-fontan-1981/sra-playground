import test from 'node:test';
import assert from 'node:assert/strict';
import {itinerary,forecast,command,transit} from '../../src/gsa/support-search.mjs';
import {scan,continueScan} from '../../src/gsa/support-cycle.mjs';
import {platform} from '../../src/gsa/rail-coupling.mjs';
import {orientation} from '../../src/gsa/terrain-panel.mjs';

const model=()=>({w:6,h:3,base:new Set([6,7,9,11]),unclaimed:new Set(),codes:new Map(),controllers:[],
  s:{p:6,phases:[],arm:0,grip:false,cargo:1,turned:false},target:11});
const frame=xs=>({walk:new Set(xs),codes:new Map()});
function movable(){
  const m=model();
  m.rail={nodes:[{x:4,y:4,next:[,,,,1]},{x:8,y:4,next:[,,,0]}],
    cargo:{span:8,breadth:4,vertical:false,hinged:true},dx:0,dy:0,
    pad:[,{}, {},{stations:[10]},{stations:[6]}]};
  return m;
}
test('A cycle closes on its starting observation and retains intermediate phases',()=>{
  const m=model();m.scene=frame([1,2]);m.unexamined=[{kind:'step',id:'a'}];
  scan(m);
  for(const z of [[2,3],[3,4],[2,3]])assert.equal(continueScan(m,frame(z)).period,undefined);
  assert.equal(continueScan(m,frame([1,2])).period,4);
  assert.deepEqual(m.controllers[0].states,[[1,2],[2,3],[3,4],[2,3]]);
});
test('An intermediate stance must be on both floors before and after a change',()=>{
  const m=model(),key={id:'bridge'};
  m.controllers.push({states:[[7,8],[8,9,10]],affected:[7,8,9,10],key});m.s.phases=[0];
  const a=itinerary(m,6);
  assert.equal(a.actions.length,6);
  assert.equal(a.actions[2].kind,'phase');
  const transition={kind:'phase',i:0};
  const lost=forecast(m,{...m.s,p:7},transition),stays=forecast(m,{...m.s,p:8},transition);
  assert.equal(lost.fell,true);
  assert.deepEqual(lost.s.phases,[0]);
  assert.equal(stays.fell,false);
  assert.equal(stays.s.p,8);
  assert.equal(itinerary(m,5),undefined);
});
test('An unobtainable destination motivates an available control acquisition',()=>{
  const m=model();m.unclaimed.add(7);
  const z=itinerary(m,6);
  assert.deepEqual([z.why,z.end],['obtain-control',7]);
  assert.equal(z.actions.length,1);
});
test('Portal matching is always conditional and ambiguous partners are not chosen',()=>{
  const codes=new Map([[1,'a'],[5,'b'],[6,'a']]);
  assert.equal(transit(codes,1),6);
  assert.equal(transit(codes,5),5);
  assert.equal(transit(codes,4),4);
  codes.set(9,'a');
  assert.equal(transit(codes,6),6);
});
test('A non-transfer can still change the orientation of the carried platform',()=>{
  const m=movable();m.codes=new Map([[7,2],[11,2]]);
  const a=command(m,m.s,{kind:'portal'}),b=command(m,{...m.s,p:7},{kind:'portal'});
  assert.deepEqual([a.p,b.p,a.turned,b.turned],[6,11,true,true]);
  assert.notDeepEqual(platform(m,1,true),platform(m,1,false));
});
test('Permission to move the remote arm expires immediately on leaving a station',()=>{
  const m=movable();
  const op={kind:'arm',d:4};
  assert.equal(command(m,m.s,op).arm,1);
  assert.equal(command(m,{...m.s,p:7},op).arm,0);
});
test('Only a latched frame can translate the cargo',()=>{
  const m=movable(),latch={kind:'latch'};
  assert(!command(m,m.s,latch).grip);
  const s={...m.s,arm:1,p:10};
  const a=command(m,s,latch),left={kind:'arm',d:3};
  assert(a.grip);
  assert.equal(command(m,s,left).cargo,1);
  assert.equal(command(m,a,left).cargo,0);
  assert.equal(command(m,a,latch).grip,true);
});
test('A solid margin without a dashed divider and a panel gives no control assumptions',()=>{
  assert.equal(orientation(Array.from({length:56},()=>Array(56).fill(2))),undefined);
});
