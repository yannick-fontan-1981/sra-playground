import test from 'node:test';
import assert from 'node:assert/strict';
import {auditSchedules} from '../../scripts/unified/transfer-schedules.mjs';
import {scheduleEvidence} from '../../scripts/unified/success-schedules.mjs';

test('complete orders survive exact enumeration over settings, clocks and revoked obligations',()=>{
  assert.deepEqual(auditSchedules(),{samples:144,feasible:144,ties:37,different:115,revoked:16,limited:144});
});
test('metered simulated orders from one prefix yield two actual level credits with every intermediate reading',()=>{
  const p=scheduleEvidence();
  const [good,other]=p.physical;
  const [pair,late]=good.orders;
  assert(pair.complete&&pair.supported&&pair.compared);
  assert.deepEqual(pair.paths.map(t=>t.cost),[51,51]);
  assert(pair.paths.every(t=>t.intermediate&&t.revised&&t.accurate&&t.credit));
  assert(!late.complete&&!late.compared&&late.paths[0].accurate);
  assert.equal(other.orders.length,5);
  assert(other.orders.every(q=>!q.supported&&q.paths.every(t=>!t.credit&&t.difference>=0)));
  const paired=p.views.filter(t=>t.code===good.code);
  assert.equal(paired.filter(t=>t.comparisons).length,3);
  assert(p.views.every(t=>t.finished));
});
