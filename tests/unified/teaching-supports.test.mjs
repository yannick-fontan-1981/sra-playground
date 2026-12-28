import test from 'node:test';
import assert from 'node:assert/strict';
import {supportEvidence} from '../../scripts/unified/success-supports.mjs';
import {supportTrials} from '../../scripts/unified/transfer-supports.mjs';
test('a visually redundant support can be necessary to issue the next action',()=>{
  const p=supportEvidence();
  assert.deepEqual([p.prevented,p.omitted,p.different,p.verified,p.matched],[33,33,7,7,33]);
  assert(p.latent.some(t=>t.unchanged&&t.first===t.blocked&&!t.won));
  assert.equal(p.roots,120);assert.equal(p.laws.length,1);assert.equal(p.learned,3);
  assert.deepEqual([p.studied,p.local,p.calibrated],[172,143,172]);
});
test('a failed omission is compatible with another order or another source',()=>{
  const a=supportTrials();
  assert.equal(a.cases,3500);assert.equal(a.uncertain,a.cases);
  assert(a.necessary&&a.substitution&&a.rebinding&&a.revocations);
});
