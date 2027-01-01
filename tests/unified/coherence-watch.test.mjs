import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {expectEffect,reviewEffect} from '../../src/gsa/knowledge/common/coherence-watch.mjs';

function image(marks){
  const rows=Array.from({length:16},()=>Array(16).fill(5));
  for(const [x,y,c=8]of marks)
    for(const i of [0,1])for(const j of [0,1])rows[y+j][x+i]=c;
  return scan(rows);
}
const meter=n=>measure(initialEffort(),{direct:true},{capacity:n});
const right=(s,h,c)=>expectEffect(s,[3,4],{d:4},[s.objects.find(t=>t.color===8).bbox],h,c);

test('a local displacement predicts the next site without changing on review',()=>{
  const c=meter(2),s=image([[2,4]]),z=image([[6,4]]);
  const first=right(s,null,c),a=reviewEffect(first,s,z,c);
  assert.equal(a.status,'consistent');
  const next=right(z,a.history,c),saved=structuredClone(next);
  assert.equal(next.target,'same-step');
  assert.deepEqual(next.context.site,[10,4]);
  assert.equal(reviewEffect(next,z,image([[10,4]]),c).status,'consistent');
  assert.equal(reviewEffect(next,z,image([[9,4]]),c).status,'contradicted');
  assert.equal(reviewEffect(next,z,null,c).status,'unknown');
  assert.deepEqual(next,saved);
  assert.equal(c.report().branches,2);
});
test('an unexpected material is a premise to test, never an automatic veto',()=>{
  const c=meter(2),s=image([[2,4],[10,4,9]]),z=image([[6,4],[10,4,9]]);
  const a=reviewEffect(right(s,null,c),s,z,c);
  const q=right(z,a.history,c);
  assert.equal(q.context.contrasted,true);
  assert.equal(reviewEffect(q,z,image([[10,4]]),c).status,'consistent');
  assert.equal(reviewEffect(q,z,z,c).status,'contradicted');
});
test('a repeated contour does not authorize single-object tracking',()=>{
  const c=meter(3),s=image([[2,4],[6,4]]),z=image([[6,4],[10,4]]);
  assert.equal(right(s,null,c).stop,'unbound-feature');
  const p=expectEffect(s,[6],{d:6,p:[2,4]},[],null,c);
  assert.equal(p.target,'same-location-change');
  assert(!reviewEffect(p,s,z,c).history.moved);
  const alone=image([[2,4]]);
  const q=expectEffect(alone,[6],{d:6,p:[2,4]},[],null,c);
  assert.equal(q.target,'addressed-recurrence');
  const v=reviewEffect(q,alone,z,c);
  assert(!v.history.moved);
  assert(v.unsettled.includes('agency'));
});
test('the wrong menu, missing margin and absence of an image leave the issue open',()=>{
  const c=meter(0),s=image([[3,4]]);
  assert.equal(right(s,null,c).stop,'capacity');
  assert.equal(expectEffect(s,[1],{d:6,p:[3,4]},[],null,c).stop,'not-in-menu');
  assert.equal(reviewEffect(right(s,null,c),s,s,c).status,'unknown');
});
