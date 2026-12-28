import test from 'node:test';
import assert from 'node:assert/strict';
import {substitutionEvidence} from '../../scripts/unified/success-reassignments.mjs';
import {deployments} from '../../scripts/unified/transfer-reassignments.mjs';

test('stale tasks and stale physical clicks need not make the same predictions',()=>{
  const x=substitutionEvidence();
  assert.equal(x.runs,20);
  assert.equal(x.tests.filter(t=>t.credit&&t.equivalent).length,1);
  assert.equal(x.tests.filter(t=>!t.credit).length,4);
  assert.deepEqual(x.measures.map(t=>t.gestures),[111,107,111,107,103,101]);
});
test('whole-horizon reassignment against independent qualification, access and charge accounting',()=>{
  const t=deployments();
  assert.equal(t.invalid,0);
  assert(t.saved>0&&t.cheaper>0);
  assert(t.blocked>0&&t.delayed>0);
  assert(t.once<t.trials&&t.continued<t.trials);
  assert.equal(deployments(50,123176).invalid,0);
});
