import test from 'node:test';
import assert from 'node:assert/strict';
import {configurationEvidence} from '../../scripts/unified/success-configurations.mjs';
import {auditConfigurations} from '../../scripts/unified/transfer-configurations.mjs';
test('change, reactivation and maintenance are distinguished at equal public origin',()=>{
  const p=configurationEvidence();
  assert.equal(p.pairedChanges,0);
  assert.deepEqual(p.uses.map(t=>t.changed),[0,2,0,2,0,2]);
  assert.equal(p.controls.length,2);
  assert(p.controls.every(t=>t.commands===4&&t.checks===4&&t.shifts===1));
  assert.equal(p.costs.undo,16);
});
test('joint memory transfers to unrelated alphabets and abstains on competing readings',()=>{
  assert.deepEqual(auditConfigurations(),{runs:30,transitions:528,ambiguities:258,consensus:1370,
    withdrawals:1628,refutations:30});
});
