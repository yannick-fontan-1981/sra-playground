import test from 'node:test';
import assert from 'node:assert/strict';
import {evidence,read} from '../../scripts/unified/harness.mjs';
import {verifyArm,verifyBatches} from '../../scripts/unified/transfer-score.mjs';
import {changes} from '../../scripts/unified/transfer-pair.mjs';

test('two factors and their complement specify eight distinct interventions',()=>{
  assert.deepEqual(changes('roles','entry'),['all','exceptroles','exceptentry',
    'exceptentryplusroles','onlyentryplusroles','onlyentry','onlyroles',undefined]);
  assert.throws(()=>changes('roles','roles'));
  assert.throws(()=>changes('rolesplussites','entry'));
});
test('a targeted replay receipt cannot certify a full panel or different batches',()=>{
  const {arms:[base,other]}=read(evidence+'U115l-results.json.gz');
  const codes=base.rows.map(t=>t.code);
  assert.equal(codes.length,2);
  assert.equal(verifyBatches(base,[codes.slice().reverse()]).size,2);
  assert.throws(()=>verifyArm(base));
  assert.throws(()=>verifyBatches(base,[[codes[0]],[codes[1]]]));
  assert.throws(()=>verifyBatches(base,[[codes[0]],[codes[0]]]));
  assert.throws(()=>verifyBatches(base,[codes,[]]));
  assert.throws(()=>verifyBatches({...base,proof:other.proof},[codes]));
  assert.throws(()=>verifyBatches({...base,rows:base.rows.slice().reverse()},[codes]));
});
