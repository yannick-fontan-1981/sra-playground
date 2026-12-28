import test from 'node:test';
import assert from 'node:assert/strict';
import {timingTrials} from '../../scripts/unified/transfer-timing.mjs';
import {timingEvidence} from '../../scripts/unified/success-timing.mjs';
test('different timing laws and compensated excursions survive independent enumeration',()=>{
  const t=timingTrials();
  assert.equal(t.laws,3);assert.equal(t.permutations,10488);
  assert(t.bad&&t.robust&&t.recoveries&&t.late);
});
test('successful prefixes alone cannot distinguish turn boundaries from a final check',()=>{
  const t=timingEvidence();
  assert(t.views.every(v=>v.finished&&(!v.active||v.tests===27&&v.known===49&&v.immediate===21&&v.ambiguous)));
  assert.equal(t.attempted,54);assert.equal(t.matched,t.known);assert.equal(t.known,49);
  assert.equal(t.early,15);assert.equal(t.corrected,27);assert.equal(t.unresolved,1);
  assert.equal(t.confirmed+t.unresolved,t.attempted);
  assert.equal(t.alternatives.supported,'close');
  assert.equal(t.deferred.length,1);
  assert(t.deferred.every(q=>q.remaining>1&&!q.chosen&&q.reset&&q.violates.includes(0)));
  assert.equal(t.previous.aligned+t.previous.missing,t.previous.count);
  assert(t.previous.provisional>0);
});
