import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
const {cases,runs:r,pairs:p}=read('docs/unified/evidence/U897b-report.json.gz');
const restored=k=>r[k].future.solved??0;

test('all rows are accounted for, even without a first measurement',()=>{
  assert.deepEqual(cases,{lines:240,distinctInputs:24,applications:12,later:12,
    arms:42,paths:10080,restored:21120});
  assert.equal(r.projected.activated,96);
  assert.equal(r.projected.settled,32);
  assert.equal(r.projected.unselected,64);
  assert.equal(r.unchanged.second,0);
  assert.equal(r.noLink.second,32);
  assert.equal(r.missing.second,0);
});
test('a public query, its receipt, retention and a subsequent decision are separate events',()=>{
  assert.equal(restored('cold'),0);
  for(const key of ['retained','none','withdrew','forgot','first','rigid']){
    assert.equal(restored(key),128);
    assert.deepEqual(p[key].future,{gain:64,loss:0});
  }
  assert.equal(restored('projected'),192);
  assert.equal(r.forgot.second,64);
  assert.equal(r.withdrew.second,0);
  assert.equal(r.withdrew.unselected,64);
  assert.equal(r.unchanged.outcomes.solved,96);
  assert.equal(restored('unchanged'),128);
  assert.equal(r.projected.next.spent.probes,0);
});
test('budget sensitivity must include efficient direct regeneration',()=>{
  for(const k of ['checked','simple','direct','fresh','permuted','short7','other7']){
    assert.equal(restored(k),192);
    assert.equal(r[k].outcomes.solved,96);
    assert.equal(r[k].metrics.cuts,0);
  }
  assert.equal(r.rebuild7.metrics.cuts,64);
  assert.equal(r.projection7.metrics.cuts,0);
  assert(r.early.metrics.spent.edges<r.interrupt.metrics.spent.edges);
  assert(r.interrupt.metrics.spent.edges<r.projected.metrics.spent.edges);
});
test('a stale assumption can be damaging inside and outside the original episode',()=>{
  assert.equal(r.concealed.outcomes.error,16);
  assert.equal(r.concealed.stale,64);
  assert.equal(r.concealed.future.error,80);
  assert.equal(r.announced.second,0);
  assert.equal(r.announced.future.error??0,0);
  assert.equal(r.reopened.future.error??0,0);
  assert.equal(r.reopened.outcomes.solved,84);
});
