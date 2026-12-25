import test from 'node:test';
import assert from 'node:assert/strict';
import {mentors} from '../../scripts/unified/distill-records.mjs';
import {digest} from '../../scripts/unified/harness.mjs';
import {audits} from '../../scripts/unified/public-audits.mjs';

test('an identical audit rechecks public observations without trusting a different action or hash',async()=>{
  const m=mentors.find(t=>t.steps[0].action===6&&t.steps[1]?.level===1);
  const steps=m.steps.slice(0,1);
  const row={code:m.code,levels:m.levels,seed:m.seed,view:'native',opening:m.opening,policy:'factored',
    state:'NOT_FINISHED',steps,hash:digest(steps),finished:false,won:0,cost:[1]};
  const {visit,counts}=audits();
  const pairs=[];
  const attend=(s,n)=>pairs.push([digest(s),digest(n)]);
  const first=await visit(row,attend);
  first.reached.push(10);
  const next=await visit({...row,policy:'factoredraw'},attend);
  assert.equal(counts.executions,1);
  assert.equal(counts.rechecked,1);
  assert.deepEqual(pairs[0],pairs[1]);
  assert.deepEqual(next.reached,[]);
  await assert.rejects(visit({...row,steps:[{...steps[0],action:2}]},attend));
  await assert.rejects(visit({...row,opening:digest('unrelated')},attend));
  assert.equal(counts.reused,1);
});
