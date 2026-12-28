import test from 'node:test';
import assert from 'node:assert/strict';
import {reentryEvidence} from '../../scripts/unified/success-reentries.mjs';
import {auditReentries} from '../../scripts/unified/transfer-reentries.mjs';

test('each initial uncovering is followed by a fresh entry from another side',()=>{
  const p=reentryEvidence();
  assert.equal(p.directions,4);
  assert.equal(p.confirmed,8);
  assert.equal(p.costs.reset,4);
  assert.deepEqual(p.uses.map(t=>t.complete),[0,0,19,6,0,0,19,6,0,0,19,6]);
  assert(p.uses.every(t=>t.ambiguous===t.complete));
});
test('incomplete evidence keeps every compatible onset, release or transit rule alive',()=>{
  assert.deepEqual(auditReentries(),{cases:288,ambiguous:215,identified:73,withdrawals:720,revisions:279});
});
