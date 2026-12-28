import test from 'node:test';
import assert from 'node:assert/strict';
import {routeEvidence,channelEvidence} from '../../scripts/unified/success-designations.mjs';
import {auditModes} from '../../scripts/unified/transfer-designations.mjs';
test('Every physical competitor is followed through the predicted reverse path',()=>{
  const q=routeEvidence();
  assert.deepEqual([q.actions,q.contrasts,q.comparable,q.negative,q.successes,q.unknown],[105,30,100,29,76,5]);
  for(const group of [q.channels,q.pairs]){
    assert.equal(group.length,6);
    for(const [i,t]of group.entries()){
      assert.equal(t.won,6);assert.equal(t.uses,i%2?t.steps:0);
      assert.equal(t.contrasts,i%2?t.code==='AMZE'?30:18:0);
    }
  }
});
test('The same site can name another edit, while an independent actor can advance the path',()=>{
  const q=channelEvidence();
  assert.deepEqual([q.pairs,q.distinct,q.old,q.movies],[314,18,150,18]);
  assert.deepEqual(q.controlled.map(t=>[t.shared,t.credits,t.commands]),[[0,6,101],[50,6,101]]);
});
test('Independent enumeration on irregular, asymmetric networks and missing exits',()=>{
  assert.deepEqual(auditModes(),{paths:30720,pairs:122880,different:12288,valid:6144,
    distances:16384,unreachable:3072,multiple:384});
});