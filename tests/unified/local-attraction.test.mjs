import test from 'node:test';
import assert from 'node:assert/strict';
import {calibrate,simulate,reached,equivalent,filled} from '../../src/gsa/attraction-dynamics.mjs';
import {attractionSearch} from '../../src/gsa/attraction-search.mjs';
import {population} from '../../src/gsa/attraction-field.mjs';

const first=[[0,-2],[-1,-1],[1,-1],[-2,0],[2,0],[-1,1],[0,1],[1,1]];
const second=[[0,-2],[-1,-1],[1,-1],[-2,0],[0,0],[2,0],[-1,1],[1,1]];
const point=(x,y,k=0)=>({x,y,k});
function field(k=2){
  return calibrate({w:50,h:46,top:6,radius:8,templates:[first,second],sizes:[1,2,3,4,5,7],
    ranks:[12,2,11,1,8,10],agents:[3,4],goals:[{k}],zones:[{x:35,y:30,half:4}],
    s:{blocks:[point(23,25,1),point(17,24,1)],mobiles:[]}});
}
test('the footprint determines exposure and asymmetry at both edges',()=>{
  const m=field(),a=point(20,25);
  assert.ok(reached(m,a,point(30,23),true));
  assert.ok(!reached(m,a,point(30,22),true));
  assert.ok(!reached(m,a,point(20,35),true));
  assert.ok(reached(m,a,point(20,15),true));
});
test('combination preserves units and mixed simultaneous inputs cannot cascade',()=>{
  const m=field(),p=point(20,23),before=equivalent(m.s.blocks);
  const z=simulate(m,m.s,p);
  assert.deepEqual(z.s.blocks,[point(20,23,2)]);
  assert.equal(equivalent(z.s.blocks),before);
  m.s.blocks.push(point(16,18,2));
  const invalid=simulate(m,m.s,p);
  assert.equal(invalid.s,m.s);
  assert.equal(invalid.events[0].kind,'reversion');
});
test('a remote action leaves autonomous pursuit and impact active',()=>{
  const m=field(4),s={blocks:[point(30,22,5)],mobiles:[point(24,22)]};
  const z=simulate(m,s,point(3,13));
  assert.deepEqual(z.s.blocks,[point(39,21,4)]);
  assert.equal(z.events[0].kind,'demotion');
  assert.equal(z.events[0].tick,1);
  assert.ok(equivalent(z.s.blocks)<equivalent(s.blocks));
});
test('one unoccupied region and a shared occupied region can coexist',()=>{
  const m=field();
  m.zones.push({x:12,y:12,half:4});m.orders[1]=[0];
  assert.ok(filled(m,{blocks:[point(34,30,2)],mobiles:[point(36,31)]}));
  m.orders[0].push(2);
  assert.ok(!filled(m,{blocks:[point(34,30,2)],mobiles:[point(36,31)]}));
});
test('the field can be searched for the first matching rank absent from the initial scene',()=>{
  const m=field();
  const plan=attractionSearch(m,5);
  let s=m.s;
  for(const p of plan.path)s=simulate(m,s,p).s;
  assert.ok(filled(m,s));
});
test('an occluding square does not erase an independently translated silhouette',()=>{
  const m=field();
  const g=Array.from({length:m.h},()=>Array(m.w).fill(0));
  for(const [x,y]of first)g[y+17][x+24]=m.agents[0];
  for(let y=16;y<=18;y++)for(let x=23;x<=25;x++)g[y][x]=m.ranks[2];
  assert.deepEqual(population(m,g),{blocks:[point(24,17,2)],mobiles:[point(24,17)]});
});
test('only a unique rectangular completion passes partial occlusion',()=>{
  const m=field();
  const g=Array.from({length:m.h},()=>Array(m.w).fill(0));
  for(let y=18;y<=19;y++)for(let x=24;x<=25;x++)g[y][x]=m.ranks[1];
  for(let y=19;y<=21;y++)for(let x=22;x<=24;x++)g[y][x]=m.ranks[2];
  assert.deepEqual(population(m,g).blocks,[point(25,19,1),point(23,20,2)]);
});
test('a fully masked mobile is not recorded as a confirmed absence',async()=>{
  const {lastPopulation}=await import('../../src/gsa/local-attraction.mjs');
  const m=field();
  m.basis={swap:false,reverseX:false,reverseY:false};
  m.s.mobiles.push(point(16,18));
  const rows=Array.from({length:m.h+1},()=>Array(m.w).fill(0));
  for(let y=16;y<=20;y++)for(let x=14;x<=18;x++)rows[y][x]=m.ranks[4];
  assert.ok(lastPopulation(m,{rows},false,4).occluded);
});
