import test from 'node:test';
import assert from 'node:assert/strict';
import {repetitionEvidence} from '../../scripts/unified/success-repetitions.mjs';
import {repetitionTrials} from '../../scripts/unified/transfer-repetitions.mjs';
test('unchanged fields include initially active inputs, one repeat distinguishes the two laws',()=>{
  const {visits,summary}=repetitionEvidence();
  assert(summary.every(t=>t.finished&&t.active===!!t.evaluated));
  assert.equal(new Set(summary.filter(t=>t.kept&&t.pending).map(t=>t.code)).size,3);
  assert.equal(visits.length,3);
  assert(visits.every(t=>t.avoidable&&t.forecasts[1].join()==='alternating'));
  assert.deepEqual(visits[0].credit,[true,false,true]);
  for(const t of visits)assert.deepEqual(t.forecasts.map(v=>v.length),[2,1,2]);
});
test('joint triggering, limited budgets, free fields and longer periods',()=>{
  const t=repetitionTrials();
  assert(t.grids&&t.limited&&t.partial&&t.cycles&&t.critical);
  assert.equal(t.critical+t.partial,t.batches);
});
