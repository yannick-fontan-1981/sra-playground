import test from 'node:test';
import assert from 'node:assert/strict';
import {replyEvidence} from '../../scripts/unified/success-replies.mjs';
import {branchTrials} from '../../scripts/unified/transfer-replies.mjs';
test('conditional continuations agree with the next public configuration and all permutations agree until credit',()=>{
  const t=replyEvidence();
  assert(t.views.every(q=>q.finished));
  assert(t.views.filter(q=>q.active).every(q=>q.closed===9&&q.local===4&&q.forks===32&&
    q.choices===224&&q.continued===32&&q.reuse===32));
  assert.equal(t.orders,24);assert.equal(t.states,96);
  assert.equal(t.controls,24);assert.equal(t.unchanged,24);
});
test('separate group effects from global test timing and dependent controls',()=>{
  const t=branchTrials();
  assert.deepEqual(t,{total:486,separate:81,interference:81,missing:81,coupled:81,
    credits:29,refuted:81,sequences:54});
});
