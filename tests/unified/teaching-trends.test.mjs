import test from 'node:test';
import assert from 'node:assert/strict';
import {holdingTrials,flowTrials} from '../../scripts/unified/transfer-trends.mjs';
import {trendsEvidence} from '../../scripts/unified/success-trends.mjs';
test('a provisional cadence is refuted and aliases are counted together',()=>{
  const x=trendsEvidence();
  assert(x.views.filter(t=>t.active).every(t=>t.conflict===1&&t.compatible===3&&t.duplicates===4));
  assert.equal(x.rivals.length,5);assert.equal(x.conflict.length,1);
});
test('vary duration, phase, rotation, rate, initial quantity and intervention on supply',()=>{
  const a=holdingTrials(),b=flowTrials();
  assert.equal(a.runs,972);assert.equal(a.unknown,0);
  assert.equal(b.flows,224);assert.equal(b.flows,b.constantSum);assert.equal(b.flows,b.leaks);
  assert.equal(b.isolated,2*b.flows);
});
