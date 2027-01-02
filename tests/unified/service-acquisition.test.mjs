import assert from 'node:assert/strict';
import {test} from 'node:test';
import {audit} from '../../scripts/unified/relational/service-acquisition.mjs';
import {read} from '../../scripts/unified/harness.mjs';

test('sealed answers reconstruct the prior and every new decision under restart',()=>{
  const v=audit(),k=v.totals;
  assert.deepEqual(v,read('docs/unified/evidence/U885b-acquisition.json.gz'));
  assert.equal(v.rows,384);
  assert.equal(v.uniqueNewInputs,12);
  assert.equal(v.inquirySources,31);
  assert.deepEqual(v.withheld,{unseen:18,hidden:5});
  assert.deepEqual(v.byPrior,{abstain:27,unresolved:15});
  assert.equal(k.discover.inquiry.distinct,2);
  assert.equal(k.discover.inquiry.proposed,10);
  assert.equal(k.discover.inquiry.max,28);
  assert.equal(k.discover.inquiry.cuts,0);
  assert.deepEqual([k.prior.solved,k.discover.solved,k.short.solved,k.unit.solved],[319,361,333,319]);
  assert.equal(k.cheap.inquiry.proposed,42);
  assert.equal(k.cheap.solved,k.prior.solved);
});

test('a substituted protocol or replay cannot certify the run',()=>{
  const inquiry=read('docs/unified/evidence/U885b-inquiry.json.gz');
  const reuse=read('docs/unified/evidence/U885b-transfer.json.gz');
  const altered=structuredClone(inquiry);
  altered.sessions[7].arms.discover.result[0].result.proposal.authority=[[0,1]];
  assert.throws(()=>audit(altered,reuse),assert.AssertionError);
  reuse.sessions[7].replies.discover.result.decisions[7].result.state='unknown';
  assert.throws(()=>audit(inquiry,reuse),assert.AssertionError);
});
