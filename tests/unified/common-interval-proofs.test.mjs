import test from 'node:test';
import assert from 'node:assert/strict';
import {outcomes,target} from '../../scripts/unified/service-interval-audit.mjs';
import {read} from '../../scripts/unified/harness.mjs';
const {layered,pressure,supports}=read(target);

test('all public interval readings are reproducible',()=>{
  assert.deepEqual(outcomes(),read(target));
});
test('an active substitution, an inactive substitution and a tolerated interruption are different',()=>{
  assert.equal(layered.uses.length,27);
  const entered=layered.uses.filter(w=>w.status==='entered');
  assert.equal(entered.length,23);
  assert(entered.every(w=>w.expected===w.observedStatus&&w.presence==='covered'));
  const changes=layered.swaps.filter(t=>t.status==='confirmed');
  assert.deepEqual(changes.map(q=>[q.at,q.within]),[[39,[]],[59,[]],[140,[147]]]);
  const live=entered.find(u=>u.due===147);
  assert(live.measured.continuous&&!live.measured.constant&&!live.measured.linked&&live.measured.fresh);
  assert.equal(live.term,'continuous');
  const interrupted=entered.find(u=>u.due===283);
  assert.deepEqual(interrupted.gaps,[279]);
  assert(interrupted.measured.returns&&!interrupted.measured.continuous);
  assert.equal(interrupted.term,'point');
});
test('a gap before the required window does not invalidate the last uninterrupted service',()=>{
  const earlier=pressure.filter(u=>!u.full.continuous);
  assert.deepEqual(earlier.map(u=>[u.first,u.activated,u.entry]),[[76,85,95]]);
  assert(!earlier[0].full.returns&&earlier[0].full.fresh);
  assert(pressure.every(u=>u.last.continuous));
});
test('continuity is not retrospectively confirmed by the exit of a blocking object',()=>{
  const rows=Object.values(supports).flat();
  assert.equal(rows.length,32);
  assert.equal(rows.filter(t=>t.seen.continuous).length,31);
  const hidden=rows.find(t=>t.possibleGaps);
  assert.equal(hidden.seen.continuous,null);
  assert.equal(hidden.seen.returns,true);
  assert.deepEqual([hidden.at,hidden.actor,hidden.load,hidden.again],[488,515,523,524]);
});
