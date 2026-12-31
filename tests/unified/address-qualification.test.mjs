import test from 'node:test';
import assert from 'node:assert/strict';
import {verify,compare} from '../../scripts/unified/address-qualification.mjs';

const path='docs/unified/evidence/U707b-address.json.gz';
const rows=verify(path);

test('passive predictions preserve the actions, including under both historical withdrawals',()=>{
  const summary=compare(rows);
  assert.equal(summary.length,15);
  for(const t of summary){
    if(t.arm==='passive')assert.deepEqual(t.changes,[]);
    if(t.arm==='simple'&&t.history==='itinerary'){
      assert.equal(t.won,8);
      assert.equal(t.issued,10);
      assert.equal(t.credits,2);
    }
  }
  const intact=summary.find(t=>t.arm==='joint'&&t.history==='intact');
  assert.deepEqual([intact.offers,intact.aligned,intact.external,intact.issued],[182,181,165,0]);
});
test('receipt tampering does not qualify as evidence',()=>{
  const corrupted=structuredClone(rows);
  const passive=corrupted.find(t=>t.arm==='passive');
  passive.records[0].events[0].before.command.p[0]++;
  assert.throws(()=>compare(corrupted));
});
