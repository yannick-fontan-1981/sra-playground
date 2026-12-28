import test from 'node:test';
import assert from 'node:assert/strict';
import {detailTrials} from '../../scripts/unified/transfer-details.mjs';
import {detailEvidence} from '../../scripts/unified/success-details.mjs';
test('omitting each field separately confirms the joint calculation on ambiguous and absent records',()=>{
  assert.deepEqual(detailTrials(),{samples:336,cuts:7152,ties:84,critical:684,absent:84,unchanged:5787,positions:70});
});
test('ambiguous detail competitors are actually submitted and the reference is restored',()=>{
  const p=detailEvidence();
  assert(p.views.every(t=>t.finished));
  assert(p.views.filter(t=>!t.active).every(t=>t.cuts===0));
  assert(p.views.filter(t=>t.active).every(t=>t.code==='REWI'?
    t.extra===7&&t.essential===2&&t.cuts===384:t.cuts===3140&&!t.extra&&!t.essential));
  assert.deepEqual(p.tests.map(t=>t.isolated),[0,0,0,0,2,5]);
  assert.equal(p.tests.reduce((n,t)=>n+t.alternatives,0),11);
  assert(p.tests.every(t=>!t.counterexamples));
});
