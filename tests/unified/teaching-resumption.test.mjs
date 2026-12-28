import test from 'node:test';
import assert from 'node:assert/strict';
import {resumptionEvidence} from '../../scripts/unified/success-resumption.mjs';
import {scopeResumption} from '../../scripts/unified/transfer-resumption.mjs';
test('two mistaken paths share one verified resumption with the same goal and operation',()=>{
  const p=resumptionEvidence();
  assert.deepEqual(p.report.map(t=>[t.tests,t.direct,t.linked,t.shared]),[[31,31,0,0],[65,63,2,1]]);
  assert(p.comparison.every(t=>t.finished));
  assert.deepEqual(p.comparison.map(t=>t.cycles),[19,6,22,10,19,6,22,10,19,6,22,10]);
});
test('distractors change component numbers and an observed revision cancels deferred work',()=>{
  assert.deepEqual(scopeResumption(),{probes:252,rebound:224,stale:252,resumed:126,versions:126});
});
