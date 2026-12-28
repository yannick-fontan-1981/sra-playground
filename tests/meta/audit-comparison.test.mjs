import test from 'node:test';
import assert from 'node:assert/strict';
import {checkAudit,compare,inputs} from '../../scripts/meta/audit-comparison.mjs';

test('the paired arms differ by the coverage history switch with the same reference and source',()=>{
  const data=inputs();
  const report=compare(data);
  assert(report.repeat.sameAudit);
  assert.equal(report.repeat.gestures,0);
  assert.equal(report.historyEffect.won,data.M100.totals.won-data.M99.totals.won);
  for(const key of ['reference','source','prior','policy']){
    const bad=structuredClone(data);
    bad.M99[key]='different';
    assert.throws(()=>compare(bad));
  }
});
test('an alternative observation cannot be counted as two successful inquiries',()=>{
  const {M93}=inputs();
  checkAudit(M93);
  M93.selfAudit.sameQuestion++;
  assert.throws(()=>checkAudit(M93));
});
