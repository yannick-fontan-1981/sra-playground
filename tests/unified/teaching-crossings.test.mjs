import test from 'node:test';
import assert from 'node:assert/strict';
import {crossingEvidence} from '../../scripts/unified/success-crossings.mjs';
import {crossingTrials} from '../../scripts/unified/transfer-crossings.mjs';
test('first reappearance separates passage and stationary or moving fusion',()=>{
  const x=crossingEvidence();
  assert(x.views.filter(t=>t.active).every(t=>t.trials[0].first===1&&t.trials[0].checks&&
    t.trials[0].live.join()==='pass'));
  assert.equal(x.alternatives.length,2);
});
test('no forced attribution after a censored or unlabelled coincidence',()=>{
  const t=crossingTrials();
  assert.equal(t.cases,2412);assert.equal(t.rejected,t.cases);assert(t.nonidentifiable&&t.moving&&t.around);
});
