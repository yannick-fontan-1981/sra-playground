import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {compare,memoryFor,openingPlans} from '../../scripts/unified/hid-transfer-check.mjs';

const runs=read(evidence+'U210d-native.json.gz');
test('same public start, pilot, paired training packet and native verdicts',async()=>{
  await memoryFor(runs);
  const got=compare(runs);
  assert.deepEqual(got,read(evidence+'U210d-results.json'));
  assert.equal(runs.length,40);
  const [first,second,third]=got;
  assert.equal(first.plans.filter(t=>t.exact).length,5);
  assert.deepEqual(second.interactions,[{a:'joint',b:'redirect',levels:6,games:1}]);
  assert.equal(third.interactions[0].levels,0);
});
test('the first diverging instruction cannot be counted as an accurate plan',()=>{
  const {row,decisions}=runs[0];
  const copy=structuredClone(decisions);
  copy[0].modeling.question.steps[0][0]++;
  assert.throws(()=>openingPlans({...row,audit:digest(copy)},copy));
});
test('different budgets or memory, a duplicated arm, and a missing replay do not pass',()=>{
  const second=runs[1];
  for(const change of [
    {memory:'0'.repeat(64)},{row:{...second.row,cost:[1000]}},
    {row:{...second.row,policy:runs[0].row.policy}},
    {proof:{...second.proof,hash:'0'.repeat(64)}},
  ])assert.throws(()=>compare(runs.with(1,{...second,...change})));
  assert.throws(()=>compare(runs.slice(1)));
});
