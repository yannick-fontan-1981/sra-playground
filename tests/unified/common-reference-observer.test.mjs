import test from 'node:test';
import assert from 'node:assert/strict';
import {verify} from '../../scripts/unified/correspondence-observer.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';

const batch=read('docs/unified/evidence/U770b-observation.json.gz');
const scores=verify(batch);
const events=(code,arm='model')=>batch.result.find(t=>t.code===code).observations[arm].notes;
test('all observer arms replay the fixed public controls with separate credits and a balanced direct control',()=>{
  assert.equal(digest(batch),'30a22f2123f0ec0638ea4c24fd06acbfb34772d6341dd208cc549cabde526c8a');
  assert.equal(Object.keys(scores).length,11);
  for(const x of Object.values(scores))assert.deepEqual([x.open,x.seen],[273,7075]);
  const m=scores.model;
  assert.deepEqual([m.fresh,m.applied,m.projected,m.confirmed,m.corrected,m.closed,m.revisions],[1,5,75,69,61,6,3]);
  assert.deepEqual(m.games,['FT09']);
  assert.equal(m.tests,scores.direct.tests);
  assert.equal(m.edges,scores.direct.edges);
  assert.equal(m.branches,24);
});
test('one local absolute rule disappears under a new palette, one relative rule remains',()=>{
  const openings=events('FT09').filter(t=>t.open);
  assert.deepEqual(openings.map(t=>t.open.defects),[4,7,14,11,12,12]);
  assert.equal(openings[0].open.rules.length,2);
  assert(openings.slice(1).every(t=>t.open.rules.length===1&&t.open.rules[0].relative&&!t.open.fresh));
  const names=['relative','absolute','cold','reverse','local','scale','symbol','pooled','induction'];
  assert.deepEqual(names.map(t=>scores[t].closed),[6,1,1,1,4,3,0,0,0]);
  assert.equal(events('FT09','reverse').find(t=>t.at===11).review.closed,false);
  assert.equal(events('SS07','pooled').find(t=>t.at===128).stop,'outside-projection');
});
test('predicted effects and support for a proposed end can vary independently',()=>{
  const x=events('FT09');
  assert.deepEqual(x.filter(t=>t.review?.revision).map(t=>[t.at,t.review.revision]),
    [[26,'effect-order'],[42,'effect-scope'],[63,'effect-scope']]);
  const r=x.find(t=>t.at===42);
  assert.equal(r.open.defects,12);
  assert.equal(r.review.pending,14);
  assert.deepEqual(r.review.changed,[0,2,3,4,7]);
  assert.equal(events('FT09','local').find(t=>t.at===42).stop,'unexplained-change');
  assert.equal(scores.pooled.confirmed,13);
  assert.equal(scores.pooled.corrected,0);
});
