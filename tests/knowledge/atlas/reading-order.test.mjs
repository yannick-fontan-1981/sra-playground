import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../../src/gsa/factors/scene.mjs';
import {measure} from '../../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {opposite,reconcile,witness,orient,challenge,inspectStart}
  from '../../../src/gsa/knowledge/atlas/reading-order.mjs';
const pay=()=>measure(initialEffort());
const point=(x,y,kind=x)=>({p:[x,y],bbox:[x,y,x,y],kind,color:kind});
function image(n=0,turn=1){
  const z=Array.from({length:20},()=>Array(21).fill(0));
  for(let i=1;i<20;i++)z[5][i]=(turn>0?20-i:i)<=n?3:1;
  return z;
}
const solution=bindings=>({bindings});
function base(shared=false){
  const e={sample:[point(4,2),point(6,2),point(4,3),point(6,3)],
    members:[2,6,8,11].map(x=>point(x,16,shared&&x===11?8:x)),
    holes:[2,6,8,11].map(x=>point(x,9)),
    problem:{groups:[{name:0,body:[{hole:0},{hole:1}]}],expected:[4,6,4,6]}};
  const reverse=opposite(e,0);
  const q=reconcile(scan(image()),e,0,[solution([0,1,2,3])],[solution([0,1,3,2])],reverse,pay());
  return {...q,e,placed:new Map(),axis:0};
}
test('reverse each word and its declarations, preserve physical hole identities',()=>{
  const m=base();
  assert.deepEqual(m.backward.expected,[6,4,6,4]);
  assert.deepEqual(m.backward.groups[0].body,[{hole:1},{hole:0}]);
  assert.deepEqual(m.e.problem.groups[0].body,[{hole:0},{hole:1}]);
  assert.equal(m.indicators.length,2);
});
test('identical tokens need no orientation investigation',()=>{
  const m=base(true);
  assert.equal(m.reading.status,'invariant');
  assert.equal(m.indicators.length,0);
  assert.equal(m.solutions.length,1);
});
test('an ambiguous result stays open when the control has not evolved twice',()=>{
  for(const dir of [1,-1]){
    const m=base();
    witness(m,image(1,dir),pay());
    const primary=orient(m,null,pay(),{}).goal;
    assert.equal(primary.joint,2);
    m.placed.set(primary.i,primary.j);
    const secondary=orient(m,null,pay(),{}).goal;
    m.placed.set(secondary.i,secondary.j);
    assert.notEqual(primary.i,secondary.i);
    witness(m,image(1,dir),pay());
    assert.equal(orient(m,null,pay(),{}).lack,'order-unresolved');
    witness(m,image(2,dir),pay());
    assert.deepEqual(orient(m,null,pay(),{}),{});
    assert.equal(m.reading.status,'assumed');
    assert.equal(m.reading.live,2);
    assert.equal(m.reading.sign,dir);
  }
});
test('a direction convention can be inverted or refused without losing earlier evidence',()=>{
  for(const invertedCue of [false,true]){
    const m=base();
    m.placed=new Map([[0,0],[1,1]]);
    witness(m,image(1),pay());
    witness(m,image(2),pay());
    assert.equal(orient(m,null,pay(),{refuseCue:true}).lack,'order-unresolved');
    assert.equal(m.solutions.length,2);
    orient(m,null,pay(),{invertedCue});
    assert.equal(m.reading.sign,invertedCue?-1:1);
  }
});
test('a premature test cannot prove the direction from silence or a simultaneous flash',()=>{
  const m=base(),prior=image();
  for(const n of [0,1,2]){
    const now=image();
    for(const x of [4,6].slice(0,n))now[2][x]=9;
    const reading=inspectStart(m,challenge(m),prior,now,pay());
    assert.equal(reading.signs.length,n);
    assert.equal(m.reading.status,'pending');
  }
});
test('account for every paired alternative or defer',()=>{
  const m=base();
  m.solutions=Array.from({length:6},()=>m.solutions).flat();
  const cost=pay();
  assert.equal(orient(m,null,cost,{}).lack,'pair-limit');
  assert.equal(cost.report().cuts,1);
});
