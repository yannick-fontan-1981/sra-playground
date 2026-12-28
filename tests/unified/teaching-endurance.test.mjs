import test from 'node:test';
import assert from 'node:assert/strict';
import {enduranceEvidence} from '../../scripts/unified/success-endurance.mjs';
import {paths,gaps} from '../../scripts/unified/transfer-endurance.mjs';

test('The witness graph preserves all initial states, effects and native closures',()=>{
  const p=enduranceEvidence();
  assert.deepEqual(p.lengths,[6,7,6,9,7,7]);
  assert.deepEqual([p.fatal,p.hosts,p.spans,p.still,p.stationaryWins,p.unchanged,p.refuted],[24,6,5,8,2,56,7]);
  assert.equal(p.pairs.length,6);
  for(const [i,t] of p.pairs.entries()){
    assert.equal(t.won,6);assert.equal(t.steps,49);
    assert.equal(t.uses,i%2?47:0);assert.equal(t.compatible,i%2?32:0);
    assert.equal(t.compared,t.compatible);assert.equal(t.substituted,0);
  }
});
test('Every prefix matters, including a debit simultaneous with completion',()=>{
  assert.deepEqual(gaps(),{trials:24864,naive:924,early:2229,accepted:6849,guarantees:6849,unresolved:6951});
});
test('Verified jumps can shorten a chain, a conflict cancels appropriations',()=>{
  assert.deepEqual(paths(),{trials:720,shorter:504,conflicts:443,blocked:443});
});
