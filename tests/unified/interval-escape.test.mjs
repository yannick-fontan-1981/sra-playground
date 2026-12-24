import {test} from 'node:test';
import assert from 'node:assert/strict';
import {roads,crossing,compress,footprint,inspectPath,pulse,period} from '../../src/gsa/moving-shadows.mjs';
import {pixel,maze} from '../../src/gsa/lit-maze.mjs';
import {clearSegment} from '../../src/gsa/fan-motion.mjs';
const scene=()=>{
  const m={w:4,h:3,W:24,H:20,pitch:4,X:4,Y:4,goal:11,wait:20,until:24,
    walk:new Set(Array.from({length:12},(_,i)=>i)),wall:new Uint8Array(480),
    timeline:new Map(),forbidden:new Map()};
  for(let t=0;t<=m.until;t++)m.timeline.set(t,{poses:[[t%8,1]],danger:new Uint8Array(480)});
  return m;
};
test('A ray that touches two corners cannot pass through a diagonal gap',()=>{
  const m=scene();
  const p=pixel(m,0);
  assert(clearSegment(m,p,p+25));
  m.wall[p+24]=1;
  assert(!clearSegment(m,p,p+25));
  assert(!clearSegment(m,p+25,p));
  assert(clearSegment(m,p,p+1));
});
test('Exposure on the far stripe invalidates the entire interval',()=>{
  const m=scene(),p=pixel(m,1);
  const mask=m.timeline.get(9).danger;mask[p+3+m.W*3]=1;
  assert(footprint(m,mask,p));
  assert(!footprint(m,mask,p-1));
  assert.equal(pulse(m,1,0,1),undefined);
  assert.equal(pulse(m,1,10,1),30);
});
test('Shortest path tie breaking and equal clocks do not imply interchangeable exposures',()=>{
  const m=scene();
  assert.deepEqual(roads(m,0).get(5),[1,5]);
  assert.equal(crossing(m,0,[1,5]).length,8);
  assert.equal(compress(m,[4,5],0).length,1);
  m.timeline.get(4).danger[pixel(m,1)]=1;
  assert.equal(compress(m,[4,5],0).length,2);
  assert.equal(inspectPath(m,0,crossing(m,0,[4,5])).hit,0);
});
test('Safe alternatives need a complete observation history for a shortcut',()=>{
  const m=scene();m.until=4;
  assert.equal(compress(m,[4,5],0).length,2);
  assert.equal(compress(m,[1,5],0).length,1);
  assert.equal(compress(m,[1,1,2],0).length,3);
  assert.deepEqual(inspectPath(m,24,crossing(m,0,[1])),{observed:0,hit:0});
});
test('The exit stops a longer committed trajectory and an intercepted pose remains excluded',()=>{
  const m=scene();m.goal=2;
  const path=crossing(m,0,[1,2,3]);
  assert.equal(path.length,8);
  m.forbidden.set(7,new Set([path[6]]));
  assert.deepEqual(inspectPath(m,0,path),{observed:6,hit:7});
  assert.equal(inspectPath(m,1,path).hit,0);
});
test('A single pause cannot establish a cyclic law',()=>{
  const m=scene();m.until=40;
  for(let i=0;i<=40;i++)m.timeline.set(i,{poses:[[1,1]]});
  period(m);assert.equal(m.cycle,undefined);
  for(let i=0;i<=40;i++)m.timeline.set(i,{poses:[[i%8,1]]});
  period(m);assert.equal(m.cycle,8);
});
test('An unstructured board offers no evidence for interception',()=>{
  assert.equal(maze(Array.from({length:32},()=>Array(32).fill(9))),undefined);
});
