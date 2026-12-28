import test from 'node:test';
import assert from 'node:assert/strict';
import {evidence,read,sum} from '../../scripts/unified/harness.mjs';
import {evaluate} from '../../scripts/unified/success-paired.mjs';
import {inspect} from '../../scripts/unified/success-handovers.mjs';

const packet=read(evidence+'U211i-paired.json.gz');
const proof=read(evidence+'U211i-paired.json');
const cohort=['SS07','SS10','SS11','SS18'];
test('compare reception planning after controlling for bank and opening',()=>{
  const r=evaluate(packet,proof.policies,cohort);
  assert.deepEqual(proof,r);
  assert.equal(r.finishes,24);
  assert.equal(r.credits,192);
  for(const t of r.results){
    assert.equal(t.steps[0]-t.steps[1],t.active.saved);
    assert.equal(t.prior.transfers,undefined);
  }
});
test('the first drop or the receipt can be wrong even in a winning demonstration',()=>{
  const records=read(evidence+'U211i-transfers.json.gz'),r=inspect(packet,records);
  assert.equal(sum(r,t=>t.tests),50);
  assert.equal(sum(r,t=>t.complete),48);
  assert.equal(sum(r,t=>t.needed),16);
  const misses=records.flatMap(t=>t.rows.filter(v=>v.tests.some(p=>!p.held||!p.aligned||!p.transferred)));
  assert.equal(misses.length,2);
  assert(misses.every(t=>!t.shorter));
});
