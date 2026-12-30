import {test} from 'node:test';
import assert from 'node:assert/strict';
import {partition,interaction,classify} from '../../scripts/unified/interference.mjs';
const compare=(...rows)=>interaction(...rows.map(r=>[r]));
test('independent writes commute even under relabelling',()=>{
  const a=compare([0,0],[1,0],[0,2],[1,2],[1,2]);
  const b=compare([6,6],[8,6],[6,9],[8,9],[8,9]);
  assert.deepEqual(a,b);
  const q=classify(a);
  assert(q.simple&&q.precedence&&q.guarded&&q.exchange&&q.both);
  assert(!q.different&&!q.beyond&&!q.away);
  assert.equal(partition([8,1,8,1,3]),'ababc');
});
test('an order difference can be explained by conflicting simple writes',()=>{
  const q=classify(compare([0],[1],[2],[2],[1]));
  assert(q.different&&q.simple&&q.precedence&&q.overlap);
  assert(!q.beyond&&!q.guarded);
  const r=classify(compare([0],[1],[1],[0],[0]));
  assert(!r.different&&r.exchange&&!r.precedence);
});
test('both actions may remain active while the first enables a new effect elsewhere',()=>{
  const a=compare([0,0,0],[1,0,0],[0,2,0],[1,2,3],[1,2,0]);
  const q=classify(a);
  assert(q.activeAndNew&&q.requiredChange&&q.both&&q.sameActivity);
  assert(!q.reverseChange);assert.equal(a.left.remote,1);
  const b=compare([0,0,0],[0,2,0],[1,0,0],[1,2,0],[1,2,3]);
  assert.deepEqual(a.left,b.right);assert.deepEqual(a.right,b.left);
  assert.equal(a.differ,b.differ);
});
test('ambiguous suppression is separate from a response at a new site',()=>{
  const t=compare([0,0],[1,0],[0,2],[1,0],[1,2]);
  assert.equal(t.left.erased,1);assert.equal(t.left.remote,0);
  assert(!classify(t).sameActivity);assert(classify(t).away);
  assert.equal(compare([0,0],[1],[2],[1],[0]),undefined);
});
