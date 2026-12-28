import test from 'node:test';
import assert from 'node:assert/strict';
import {timingEvidence} from '../../scripts/unified/success-termini.mjs';
import {deadlineTrials} from '../../scripts/unified/transfer-termini.mjs';
test('delay the credit test through the last step and verify the next autonomous reply from both observations',()=>{
  const r=timingEvidence();
  assert(r.views.every(t=>t.finished&&t.active===!!t.blocks&&t.active===!!t.tails));
  assert.equal(r.credit[0].common,5);
  assert.deepEqual(r.replies[0].observed.map(t=>t.credited),[true,false]);
});
test('remove the danger, the remaining space or the delayed check and the effect disappears',()=>{
  const t=deadlineTrials();
  assert(t.matched&&t.obstructions&&t.stock);
  assert.equal(t.obstructions,t.harmless);assert.equal(t.matched,t.insufficient);assert.equal(t.stock,t.early);
});
