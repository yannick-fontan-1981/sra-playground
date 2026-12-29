import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {future,SituatedEffects,variation,calibrated} from '../../src/gsa/factors/situated-effects.mjs';
function at(x,y=4){
  const rows=Array.from({length:11},()=>Array(11).fill(0));
  rows[y][x]=3;
  return scan(rows);
}
test('materializing a partial effect does not modify the current image or accept a clipped proposal',()=>{
  const s=at(4),next=future(s.rows,[[4,4,0],[4,5,3]]);
  assert.equal(s.rows[4][4],3);
  assert.equal(s.rows[5][4],0);
  assert.equal(next[4][4],0);
  assert.equal(next[5][4],3);
  assert.equal(next[3],s.rows[3]);
  assert.equal(future(s.rows,[[11,0,1]]),undefined);
  assert.equal(future(s.rows,[[1.1,1,2]]),undefined);
});
test('one unobserved direction can predict a return or a departure before the next image',()=>{
  const m=new SituatedEffects(),a=at(3),b=at(4),c=at(5);
  m.start(a);
  const blind=m.predict(a,{d:4});
  assert.equal(blind.q,undefined);
  m.observe(a,b,{d:4},false,false,blind);
  m.start(b);
  const onward=m.predict(b,{d:4}),back=m.predict(b,{d:3});
  assert.equal(onward.mode,'novel');assert.equal(back.mode,'returned');
  assert.equal(variation(onward),1);assert.equal(variation(back),-1);
  assert.equal(calibrated(onward),0);
  m.observe(b,c,{d:4},false,false,onward);
  m.start(c);
  const improved=m.predict(c,{d:4});
  assert.ok(calibrated(improved)>0);
  assert.equal(m.counts.precise,1);assert.equal(m.counts.complete,1);
  assert.equal(m.counts.returned,0);
  m.boundary();
  assert.equal(m.predict(a,{d:4}).q,undefined);
  assert.equal(m.seen.size,0);
});
test('the local witness is preserved when another prediction would replace it',()=>{
  const m=new SituatedEffects();
  const local={changes:[[1,1,3]],path:['actor','control','follow']},
    rival={changes:[[1,1,4]],path:['actor','control','follow']};
  m.here.predict=()=>local;
  m.anywhere.predict=()=>rival;
  const a=at(3);m.start(a);
  const q=m.predict(a,{d:4});
  assert.equal(q.q,local);assert.equal(q.alternate,true);
});
