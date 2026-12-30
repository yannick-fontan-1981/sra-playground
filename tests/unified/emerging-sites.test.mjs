import {test} from 'node:test';
import assert from 'node:assert/strict';
import {proposeSites} from '../../src/gsa/factors/emerging-sites.mjs';
import {score,paired,summarize} from '../../scripts/unified/predict-sites.mjs';
const point=(x,y)=>Array.from({length:7},(_,j)=>Array.from({length:7},(_,i)=>+(i===x&&j===y)));
const x=point(2,2),a=point(3,2),b=point(2,3);
test('two motions of one participant predict a point outside both edits',()=>{
  const q=proposeSites(x,a,b),r=proposeSites(x,b,a);
  assert.equal(q.room.size,46);assert.deepEqual(q.left,r.right);
  assert.deepEqual(q.left.shared,new Set([24]));
  assert.deepEqual(q.right.shared,q.left.shared);
  assert(q.left.near.has(24)&&q.left.transport.has(24));
  assert(!q.left.repeat.has(24));
  for(const predictions of [q.left,q.right])for(const sites of Object.values(predictions))
    for(const site of sites)assert(q.room.has(site));
  const change=u=>u.map(v=>v.map(c=>c?11:8));
  assert.deepEqual(proposeSites(change(x),change(a),change(b)),q);
});
test('same result under both orders is a separate target',()=>{
  const q=proposeSites(x,a,b),c=point(3,3);
  const t=score(q,x,c,c);assert.equal(t.target,0);assert.equal(t.common,1);
  assert.equal(t.arms.shared.same,1);assert.equal(t.arms.shared.found,0);
  const z=score(q,x,c,b);assert.equal(z.target,1);assert.equal(z.first,1);assert.equal(z.second,0);
  assert.equal(z.arms.shared.direct+z.arms.shared.opposite,0);
  assert.equal(z.arms.shared.found,1);
  const s=summarize([t,z]).metrics.shared;
  assert.equal(s.size,2);assert.equal(s.correct,1);assert.equal(s.expected,1/46);
  const y=paired([{code:'sample',items:[{...t,required:false},{...z,required:true}]},
    {code:'single',items:[{...z,required:true}]}]);
  assert.equal(y.n,1);assert.equal(y.average,1);
});
test('alignment can be directional even without a movable component',()=>{
  const z=point(-1,-1),p=proposeSites(z,point(2,3),point(3,3));
  assert.deepEqual(p.left.align,new Set([25]));assert.deepEqual(p.right.align,new Set([22]));
  const c=score(p,z,point(4,3),z);
  assert.equal(c.arms.align.direct,1);assert.equal(c.arms.align.opposite,0);
  assert.equal(c.arms.shared.size,0);
});
test('abstain on missing observations, no positive answer on a saturated view',()=>{
  assert.equal(proposeSites(),undefined);assert.equal(proposeSites(x,a),undefined);
  assert.equal(proposeSites(x,a,[b[0]]),undefined);
  const z=[[0]],u=[[1]],q=proposeSites(z,z,u),r=score(q,z,z,u);
  assert.equal(q.room.size,0);assert.equal(summarize([r]).metrics.line.expected,0);
});
