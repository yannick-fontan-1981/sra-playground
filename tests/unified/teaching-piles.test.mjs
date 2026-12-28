import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {archive} from '../../scripts/unified/teaching-sources.mjs';
import {groupEvidence} from '../../scripts/unified/success-groups.mjs';
test('the first failed extrapolation changes the next contact model without erasing its error',()=>{
  const {events,summary}=read(archive+'decisions/HANO.json.gz');
  assert.deepEqual(summary.ends,[6,16,30,60]);
  assert.equal(summary.consultations,60);
  assert.deepEqual(events[0].assessment.revise,['via/same-tone']);
  assert.equal(events[0].proposal.facts.reach,0);
  assert(events[1].proposal.facts.reach>0);
  assert(events.every(t=>t.assessment.retained.includes('contact')));
  assert(events.filter(t=>t.observation.credit).every(t=>t.observation.detail.lastPredicted));
  assert.equal(summary.tests.open,0);
});

test('the same successful movements lead to smaller calls after rebinding and to gains on displaced jobs',()=>{
  const {calls,stats,priced}=groupEvidence();
  assert.deepEqual(calls,[13,13,13]);
  assert(priced.every(t=>t>0));
  assert(stats.every(t=>t.solved[3]>t.solved[2]));
});
