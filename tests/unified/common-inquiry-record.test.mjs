import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {native,verifyNative} from '../../scripts/unified/inquiry-native-verdict.mjs';
import {archive,interaction} from '../../scripts/unified/inquiry-verdict.mjs';

test('native activations, comparison at equal calculation, source control and scope',()=>{
  const d=read(native),stats=verifyNative(d);
  assert.equal(stats.audit.length,40);
  assert.equal(stats.data.model.all.won,34);
  assert.equal(stats.data.model.all.steps,416);
  const diverging=Object.values(stats.deltas).flatMap(t=>t.unlinked?[t.unlinked]:[]);
  assert.equal(diverging.length,5);
  assert(diverging.every(t=>t.equalSpent&&t.equalBranches));
  const changes=Object.keys(stats.deltas).filter(k=>stats.deltas[k].original);
  assert.deepEqual(changes,['SB26']);
  const q=d.items.find(t=>t.arm==='model'&&t.origin.code===changes[0]).result;
  const probes=q.events.filter(e=>e.proof.forecasts.some(t=>t.change==='distinguish-end'));
  assert.equal(probes.length,1);
  assert.equal(probes[0].review.reads[0].revision,'no-end-measured');
  assert.equal(q.events[q.events.indexOf(probes[0])+1].proof.requests.length,2);
});
test('the factorial interaction is counted by episode before grouping by world',()=>{
  const {runs,verdict:v}=read(archive);
  const t=interaction(runs);
  assert.deepEqual(t,v.joint);
  assert.equal(t.total,57);
  assert.equal(t.unique.length,54);
  assert.equal(t.exclusiveBases.length,17);
  assert.equal(t.loss.length,0);
  assert.equal(t.comparable,t.divergent);
  assert.equal(v.summary.model.outOfTime,0);
  assert.equal(v.summary.model.losses,39);
  for(const i of t.unique){
    const row=runs.model.rows[i];
    assert.equal(row.truth.spare,1);
    assert.equal(row.truth.cue,'initial');
  }
});
