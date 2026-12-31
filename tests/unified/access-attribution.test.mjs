import test from 'node:test';
import assert from 'node:assert/strict';
import {attribution} from '../../scripts/unified/access-attribution.mjs';
import {read} from '../../scripts/unified/harness.mjs';

const a=attribution();
test('No shift, loss or win in the intact relay, including the direct calculation',()=>{
  assert.deepEqual(a,read('docs/unified/evidence/C6c-access.json.gz'));
  assert.equal(a.standard.acts.length,0);
  for(const r of Object.values(a.standard.labelled)){
    assert.equal(r.won,a.initial.vacant.won);
    assert.equal(r.steps,a.initial.vacant.steps);
    assert(!r.losses.length&&!r.gains.length&&!r.shifts&&!r.changed.length);
    assert(r.expanded&&r.edges&&r.sensors.totalMs&&r.search.totalMs&&r.consultation.totalMs);
  }
  assert.equal(a.standard.labelled.advice.trials,3);
  assert.equal(a.standard.labelled.noReview.trials,0);
});
test('The intervention has a public witness and a limited causal claim',()=>{
  const {acts,labelled:l}=a.stress;
  assert.equal(acts.length,1);
  assert.equal(acts[0].credits,0);
  assert.equal(acts[0].saved,2);
  assert.equal(acts[0].active.at(-1).status,'crossed');
  assert.equal(acts[0].passive.at(-1).status,'crossed');
  assert.equal(acts[0].passive.at(-1).ordinal-acts[0].active.at(-1).ordinal,1);
  for(const t of [l.noChoice,l.noTime,l.noFacts]){
    assert.deepEqual(t.changed,[{code:acts[0].code,levels:0,gestures:2}]);
    assert.equal(t.shifts,0);
  }
  for(const t of [l.noReview,l.direct]){
    assert.deepEqual(t.changed,[]);
    assert.equal(t.shifts,1);
  }
});
