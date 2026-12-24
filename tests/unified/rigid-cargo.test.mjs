import test from 'node:test';
import assert from 'node:assert/strict';
import {reviseGrouping} from '../../src/gsa/rigid-cargo.mjs';
import {advance,rotation,deliveryRoute,interpretations} from '../../src/gsa/rigid-route.mjs';
const w=9;
const grid=()=>{
  const walk=new Set();
  for(let i=0;i<7;i++)for(let j=0;j<w-1;j++)walk.add(i*w+j);
  return {walk,w,delta:[-w,w,-1,1],inkAt:new Map([[22,9],[28,13],[29,13]]),
    supports:new Map([[9,[22]],[13,[28,29]]]),material:new Map([[2,[31,40]]]),
    pairs:new Map(),forbidden:new Set(),rejected:new Set()};
};
const start=()=>({p:22,cargo:[{cells:[31,40],ink:2,fixed:false}],held:0});
test('the carrier acts as a pivot and a distant extremity can block it',()=>{
  const m=grid(),s=start(),h=interpretations(m)[0];
  assert.equal(h.pivot,9);
  assert.deepEqual(rotation(m,s.cargo[0].cells,22,1),[20,21]);
  assert.deepEqual(advance(m,h,s,5).s.cargo[0].cells,[20,21]);
  m.walk.delete(20);
  assert.equal(advance(m,h,s,5),undefined);
  assert.deepEqual(advance(m,{...h,turn:-1},s,5).s.cargo[0].cells,[23,24]);
  m.walk.delete(41);
  assert.equal(advance(m,h,s,4),undefined);
});
test('the release predicate ranges over the load, subsequent entry sees a solid article',()=>{
  const m=grid(),s=start(),plan=deliveryRoute(m,s,15);
  let q=s;
  for(const d of plan.steps)q=advance(m,plan.h,q,d).s;
  assert(q.cargo[0].fixed);
  assert.deepEqual(q.cargo[0].cells,[28,29]);
  const d=m.delta.findIndex(v=>q.cargo[0].cells.includes(q.p+v))+1;
  assert(d);
  assert.equal(advance(m,plan.h,q,d),undefined);
  const partial={...s,p:31,cargo:[{ink:2,cells:[29,30],fixed:false}]};
  assert.equal(advance(m,plan.h,partial,5),undefined);
  m.inkAt.set(partial.p,13);
  assert.equal(advance(m,plan.h,partial,5),undefined);
});
test('a selection can refute maximal connectivity without disturbing a fixed article',()=>{
  const m=grid(),s={p:22,held:-1,cargo:[{cells:[18,19,20,21],ink:4,fixed:false},
    {cells:[40],ink:1,fixed:true}]};
  const v={p:22,articles:new Map([[18,4],[19,4],[20,8],[21,8],[40,1]])};
  const {state,tint}=reviseGrouping(m,s,v);
  assert.equal(tint,8);
  assert.deepEqual(state.cargo[state.held].cells,[20,21]);
  assert.deepEqual(state.cargo[0].cells,[18,19]);
  assert(state.cargo[1].fixed);
  v.articles.delete(19);
  assert.equal(reviseGrouping(m,s,v),undefined);
});
