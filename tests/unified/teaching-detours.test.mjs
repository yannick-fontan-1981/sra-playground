import test from 'node:test';
import assert from 'node:assert/strict';
import {detourEvidence} from '../../scripts/unified/success-detours.mjs';
import {auditDetours} from '../../scripts/unified/transfer-detours.mjs';

test('a proposed return after the chosen prefix is paid for and independently read',()=>{
  const a=detourEvidence();
  assert.deepEqual(a.map(t=>t.controls.tests),[31,65]);
  assert.deepEqual(a.map(t=>t.controls.confirmation),[31,63]);
  for(const {controls:c,counts} of a){
    assert.equal(c.source,c.tests);
    assert.equal(c.supported,c.tests);
    assert.equal(c.restored,c.tests);
    assert(counts.every(t=>t.complete&&t.n===t.sources));
  }
});
test('the shortest recovery after a service agrees with exhaustive words',()=>{
  assert.deepEqual(auditDetours(),{cases:400,returned:144,withdrawn:144,lostAfterService:208,neededSupply:22});
});
