import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {archive} from '../../scripts/unified/teaching-sources.mjs';
import {interventionEvidence,jointEvidence} from '../../scripts/unified/success-exchanges.mjs';
import {experiments,repetition} from '../../scripts/unified/transfer-obligations.mjs';
test('the complete role set rather than an arbitrary naming survives every step',()=>{
  const {summary,events}=read(archive+'decisions/LP85.json.gz');
  assert.equal(summary.decisions,99);
  assert.equal(summary.consultations,99);
  assert.equal(summary.tests.open,0);
  assert.equal(summary.tests.refuted,0);
  assert(events.every(t=>t.assessment.retained.includes('inventory')));
  assert(events.some(t=>t.proposal.facts.stages&&t.proposal.facts.protected?.length));
});
test('omitting storage and swapping preparations are different counterfactual questions',()=>{
  const {statistics:s}=interventionEvidence();
  assert.equal(s.withoutStorage.count,14);assert.equal(s.withoutStorage.won,0);
  assert.equal(s.swap.won,11);assert.equal(s.swap.count,23);
  assert.equal(s.undo.won,6);assert.equal(s.reset.won,6);
  const corrupt=read(evidence+'U212h-exchange.json.gz');
  corrupt.rows[0].list.find(t=>t.label==='reset').track[1].after=null;
  assert.throws(()=>interventionEvidence(corrupt));
});
test('all joint preconditions match the forward paths and caching leaves actions unchanged',()=>{
  const {scores}=jointEvidence('U212j');
  const paired=read(evidence+'U212j-paired.json');
  assert(paired.results.every(t=>t.same));
  assert(scores.filter(t=>!t.cut).every(t=>t.reused>0));
  assert.equal(scores.filter(t=>t.cut).reduce((n,t)=>n+t.reused,0),0);
});
test('count both table costs and reuses on independent permutations',()=>{
  assert.deepEqual(experiments(),read(evidence+'U212i-obligations.json'));
  assert.deepEqual([1,4,8].map(n=>repetition(32,n)),read(evidence+'U212j-reuse.json'));
});
