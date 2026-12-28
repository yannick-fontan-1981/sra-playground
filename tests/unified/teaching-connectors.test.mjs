import test from 'node:test';
import assert from 'node:assert/strict';
import {connectorEvidence} from '../../scripts/unified/success-connectors.mjs';
import {auditReuse,auditPrice} from '../../scripts/unified/transfer-connectors.mjs';

test('Each alternative completion is paid and the cheaper budget is impossible',()=>{
  const p=connectorEvidence();
  assert.deepEqual(p.prices,[41,29,24]);assert.equal(p.extra,77);
  assert.equal(p.alternatives,290);assert.equal(p.pairs.length,6);
  for(const [i,t]of p.pairs.entries()){
    assert.equal(t.uses,i%2?85:0);assert.equal(t.reuse.length,i%2?4:0);
    assert.equal(t.steps,85);assert.equal(t.won,6);
    if(i%2)assert.deepEqual(t.reuse.at(-1).axes,[0,1,3]);
  }
});
test('All four-site directed topologies agree with the independent metric closure',()=>{
  assert.deepEqual(auditPrice(),{trials:98304,unreachable:36897,extra:34647,paid:52124});
});
test('Factor words survive changes of axis, sense, origin and domain size',()=>{
  assert.deepEqual(auditReuse(),{trials:192,permuted:112,rejected:12});
});