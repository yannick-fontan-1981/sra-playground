import test from 'node:test';
import assert from 'node:assert/strict';
import {acquisitionEvidence} from '../../scripts/unified/success-acquisitions.mjs';
import {auditSharing} from '../../scripts/unified/transfer-acquisitions.mjs';

test('change after release and revisit both witnesses before actual terminal credit',()=>{
  const x=acquisitionEvidence();
  const [a,b]=x.rehearsals.map(t=>t.data[0]);
  assert(a.inverse);
  assert(!b.inverse&&!b.geometry&&b.independent);
  assert.deepEqual(x.counters.map(t=>t.probe),[0,0,1,1,0,0,1,1,0,0,1,1]);
  assert(x.counters.every(t=>t.finished&&(!t.probe||t.retained&&t.kept)));
});
test('returning demands revoke even a previously independent delivery',()=>{
  assert.deepEqual(auditSharing(),{samples:256,retained:40,unknown:88,revoked:8,pending:136});
});
