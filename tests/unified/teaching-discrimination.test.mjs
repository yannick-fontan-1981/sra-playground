import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence,sum} from '../../scripts/unified/harness.mjs';
import {certify} from '../../scripts/unified/teaching-cycle.mjs';
import {samples,prefixes,submissions} from '../../scripts/unified/teaching-discrimination.mjs';
import {inspectComponents} from '../../scripts/unified/success-components.mjs';

const saved=n=>read(evidence+n+'.json.gz');
test('known categories do not rule out all rival operations',()=>{
  const s=certify('CATL',samples());
  assert.equal(s.forks,117);
  const {events}=saved('U211c/decisions/CATL');
  const omitted=events.flatMap(t=>t.proposal.facts.frontier);
  assert.equal(omitted.length,120);assert(omitted.every(t=>t==='correct'));
  const both=events.filter(t=>t.proposal.out.test.length===2);
  assert.equal(both.length,8);
  assert.equal(both.filter(t=>t.proposal.out.test.every(x=>!x)).length,2);
});
test('a wrong association, a conflict, and a completed task have distinct effects',()=>{
  const s=certify('SEQN',prefixes());
  assert.equal(s.tests.refuted,2);
  const {events}=saved('U211c/decisions/SEQN');
  assert.deepEqual(events.filter(t=>t.assessment.revise.length).map(t=>t.proposal.index),[2]);
  assert.deepEqual(events.filter(t=>t.observation.detail.distinguishable&&
    t.observation.detail.interruption).map(t=>t.proposal.index),[23,31]);
  assert.deepEqual(events.filter(t=>t.proposal.step===1&&t.proposal.facts.preserving==null)
    .map(t=>t.proposal.level),[4,5]);
});
test('a winning submission does not imply the answer was forced',()=>{
  const s=certify('MIND',submissions());
  assert.equal(s.decisions,80);
  const {events}=saved('U211c/decisions/MIND');
  const winners=events.filter(t=>t.observation.credit).map(t=>t.proposal.facts);
  assert.deepEqual(winners.map(t=>t.candidates),[1,1,1,2,1,16]);
  assert.equal(winners.filter(t=>t.forced).length,4);
  const refuted=events.flatMap(t=>t.assessment.revise);
  assert.equal(refuted.filter(x=>x.startsWith('vacant-if-changed/')).length,20);
  const empty=events.filter(t=>t.assessment.retained.includes('empty/repeat'));
  assert.equal(empty.length,5);assert(empty.every(t=>t.assessment.revise.includes('fork/repeat')));
});
test('opposite effects of a reversal are compared against real actions',()=>{
  const result=inspectComponents(saved('U211t-paired'),saved('U211t-programs'));
  assert.equal(sum(result.panels,t=>t.exceptions),48);
  assert.equal(result.signals.modeled,17);assert.equal(result.signals.unknown,9);
  assert.equal(result.signals.supported,65);
  assert.equal(result.phrases.supported,52);
  assert.equal(result.phrases.errors,0);
  assert(result.phrases.tested.every(t=>t.reverse===false));
});
