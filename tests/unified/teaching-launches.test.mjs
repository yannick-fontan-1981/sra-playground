import assert from 'node:assert/strict';
import test from 'node:test';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {archive} from '../../scripts/unified/teaching-sources.mjs';
import {inputs,verifyInputs,activeInputs} from '../../scripts/unified/success-inputs.mjs';
import {grid} from '../../scripts/unified/transfer-words.mjs';
test('every prefix has a recorded forecast, including the false transition and subsequent revision',()=>{
  const {summary,events}=read(archive+'decisions/GLOB.json.gz');
  assert.equal(summary.decisions,14);
  assert.equal(summary.consultations,14);
  assert.equal(summary.tests.open,0);
  assert(events[7].assessment.revise.includes('complete'));
  assert(events[7].assessment.revise.includes('cascade'));
  const retry=events[8].proposal.facts;
  assert.notEqual(events[6].proposal.facts.start,retry.start);
  assert(retry.models<events[7].proposal.facts.models);
});
test('button and highlighted contact have identical movies on paired conditions',()=>{
  const t=activeInputs('U212f');
  assert.equal(t.controls,21);
  assert(t.measurements.every(q=>q.jobs.length===7&&q.won===6));
  const a=inputs();
  a.rows[0].trials[2].frames.pop();
  assert.throws(()=>verifyInputs(a));
});
test('reverse preconditions with automatic effects agree with independent forward evaluation',()=>{
  const r=grid();
  assert.deepEqual(r,read(evidence+'U212f-words.json'));
  assert(r.groups.batch.exclusive>0);
});
