import {test} from 'node:test';
import assert from 'node:assert/strict';
import {digest,read} from '../../scripts/unified/harness.mjs';

const q=read('docs/unified/evidence/U907b-report.json.gz');
const {arms:r,pairs:p,interaction:i}=q;
test('the release covers every weighted comparison and counts work actually done',()=>{
  assert.equal(digest(q),'9386f2cc459aa4c16d318fcd0b2e303cad40145114a316396a65601282ccb1d9');
  assert.deepEqual(q.sizes,{questions:7,contexts:8,observations:98304,demands:86016,
    weighted:860160,uniqueByArm:623,repeated:8960});
  for(const a of Object.values(r)){
    assert.equal(a.errors+a.wrong,0);
    assert(a.peak<=32);
    assert.equal(Object.values(a.each).reduce((x,v)=>x+v,0),a.after);
    assert.equal(a.reuse.actual.probes,0);
    assert.equal(a.each.joint,12288);
    assert.equal(a.each.independent,12288);
  }
});
test('a class can be correctly read but have no action effect without a consumer',()=>{
  assert.equal(q.simple.sequence,0);
  assert.equal(q.simple.differentMemory,0);
  assert.equal(r.neither.after,r.informed.after);
  assert.equal(r.both.solved,r.neither.solved);
  assert.equal(i.present,1392);
  assert.equal(i.after,1824);
  assert.equal(p.protected.laterWon,4736);
  assert.equal(p.protected.laterLost,2912);
  assert.equal(p.protected.laterWon-p.protected.laterLost,i.after);
});
test('distinguish reordering, spending beyond the answer, and observations with no net outcome',()=>{
  assert.equal(p.informed.laterWon,4576);
  assert.equal(p.informed.laterLost,0);
  assert.equal(p.informed.wonLaterAtSameProbes,1584);
  assert.equal(p.informed.wonLaterAtMoreProbes,2992);
  assert.equal(p.informed.redundant,640);
  assert.equal(r.both.charged.probes-r.informed.charged.probes,1968);
  assert.equal(r.both.laterProbes,2400);
  assert.equal(p.stop.laterWon,5632);
  assert.equal(p.stop.laterLost,0);
  assert.equal(r.stop.laterProbes,0);
  assert.equal(r.both.after,74592);
  assert.equal(r.first.after,64448);
  assert.equal(r.forget.after,27648);
});
test('withdrawal of the learned reading can help one future demand and hurt another',()=>{
  const {main,other}=p.protected.examples.loss;
  assert.equal(main.current,'solved');
  assert.equal(other.current,'unresolved');
  assert.equal(main.after.reversed,'unresolved');
  assert.equal(other.after.reversed,'solved');
  assert.equal(main.after.delegated,'solved');
  assert.equal(other.after.delegated,'unresolved');
  assert.equal(main.trials.length,other.trials.length);
});
