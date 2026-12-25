import test from 'node:test';
import assert from 'node:assert/strict';
import {adjacent,face} from '../../src/gsa/portal-floors.mjs';
import {arrived,transition,itinerary,measureAllowance,forecastBar,attempt,region} from '../../src/gsa/landing-search.mjs';
import {floorPose} from '../../src/gsa/oriented-landings.mjs';

function world(){
  const a={land:new Set([7,8,10]),links:new Map([[9,{dir:3,dz:1}]]),region:new Map([[7,7],[8,7],[10,10]])};
  const b={land:new Set([10,15]),links:new Map([[9,{dir:4,dz:-1}]]),region:new Map([[10,10],[15,10]])};
  return {n:6,initial:{z:0,p:7,entry:0},goal:{z:1,p:10},maps:new Map([[0,a],[1,b]])};
}
test('the facing rim survives an opaque cursor and an exchange of axes',()=>{
  const m={passive:71,active:39,back:24};
  const tile=[[71,71,71,71],[23,99,99,23],[71,99,99,71],[39,39,39,39]];
  assert.deepEqual(face(tile,m),{dir:1,dz:1});
  assert.deepEqual(face(tile.map((_,i)=>tile.map(r=>r[i])),m),{dir:3,dz:1});
  assert.deepEqual(face([Array(4).fill(24),...tile.slice(0,3).reverse()],m),{dir:2,dz:-1});
  assert.equal(face(tile.map(r=>r.map(()=>1)),m),undefined);
});
test('the inverse crosses back in place before leaving for the prior room',()=>{
  const m=world(),step=(s,d)=>transition(m,s,d).s;
  const a=step(m.initial,4),b=step(a,4);
  assert.deepEqual(b,floorPose({...m.maps.get(1),z:1,p:9}));
  assert.equal(region(m,b),'1/10');
  assert.equal(step(b,2),b);
  assert.deepEqual(step(b,3),{z:0,p:9,entry:3});
  assert.deepEqual(step(step(b,3),3),a);
  assert.equal(transition(m,b,0).s,m.initial);
  assert.ok(arrived(m,step(b,4)));
  assert.ok(!arrived(m,{...step(b,4),z:0}));
  assert.equal(transition(m,{z:0,p:10,entry:0},3).kind,'blocked');
  assert.equal(adjacent(m,11,4),undefined);
});
test('a missing destination chart is a probe and the return is costed',()=>{
  const m=world();
  assert.equal(itinerary(m,m.initial,2),undefined);
  assert.deepEqual(itinerary(m,m.initial,3).path,[4,4,4]);
  m.maps.delete(1);
  const p=itinerary(m,m.initial,6);
  assert.equal(p.complete,false);
  assert.equal(p.support,true);
  assert.deepEqual(p.back,[3,3,3]);
  assert.equal(m.maps.size,1);
  m.maps.get(0).land.delete(10);
  assert.equal(itinerary(m,m.initial,6).support,false);
  m.denied=new Set([attempt(m.initial,4)]);
  assert.equal(itinerary(m,m.initial,6),undefined);
});
test('meter evidence includes unchanged ticks, skipped ticks and impossible histories',()=>{
  const free={low:1,high:Infinity};
  assert.deepEqual(measureAllowance(free,9,1,9),{low:10,high:Infinity});
  assert.deepEqual(measureAllowance(free,16,1,12),{low:4,high:4});
  assert.equal(measureAllowance({low:7,high:9},16,1,12),undefined);
  for(const width of [5,17,29])for(let capacity=2;capacity<=160;capacity++){
    let bounds=free;
    for(let i=1;i<capacity;i++){
      const shown=width-Math.floor(width*i/capacity);
      const [lo,hi]=forecastBar(bounds,width,i);
      assert.ok(lo<=shown&&shown<=hi);
      bounds=measureAllowance(bounds,width,i,shown);
      assert.ok(bounds.low<=capacity&&bounds.high>=capacity);
    }
  }
});
