import assert from 'node:assert/strict';
import test from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {asset,results,verifyEvidence} from '../../scripts/unified/access-disclosures-verdict.mjs';

test('exact K prefix, conditions and native replay on all active A+B rights',()=>{
  const data=read(asset),r=results(data);
  assert.deepEqual(r,data.report);
  assert.deepEqual([r.steps,r.credits,r.won],[2265,78,9]);
  assert.deepEqual(r.eligible,['SS02']);
  const [v]=r.notes.SS02.receipts;
  assert.equal(v.at,24);
  assert.deepEqual(v.observations.conversion,{changed:3,enter:5,leave:6});
  assert.deepEqual(v.observations.passage,{changed:19,entered:23});
  assert(!r.notes.SS04.emitted);
  assert.equal(r.why['different-representation'],8);
});
test('claim needs a later visible entry, strictly before the credit and inside the account',()=>{
  const q={retained:true,observations:{passage:{changed:2,entered:3}},spent:{branches:1,edges:3,tests:2}};
  const t={review:{cost:{branches:31,left:{edges:3,tests:2}}}};
  verifyEvidence(q,t,4);
  assert.throws(()=>verifyEvidence(q,t,3));
  t.review.cost.branches++;
  assert.throws(()=>verifyEvidence(q,t,4));
});