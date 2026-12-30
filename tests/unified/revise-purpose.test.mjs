import test from 'node:test';
import assert from 'node:assert/strict';
import {answer} from '../../src/gsa/factors/transfer-questions.mjs';
import {separateAt,separateDecision,separateVotes} from '../../src/gsa/factors/revise-purpose.mjs';
import {score} from '../../scripts/unified/assign-evidence.mjs';

test('disagreement about the destination is not agreement that none exists',()=>{
  const q=separateVotes([1,1,2,4,8]);
  assert.equal(q.yes,false);assert.equal(q.existence,true);assert.equal(q.where,2);
  assert.equal(q.coverage,.6);assert.equal(q.weight,.2);assert.equal(q.ties,3);
  assert.throws(()=>separateVotes([]));
});
test('a trial can revise the possibility without changing the assigned role',()=>{
  const p={need:'x',masks:[1,1,2,4,4]};
  const a=[[],[],[],['x'],[]].map(answer);
  const q=separateAt(p,a,answer(['x','other']));
  assert(q.unknown);assert.equal(q.gates.before,false);assert(q.gates.permission);
  assert.equal(separateDecision(q,'permission','before'),4);
  assert.equal(separateDecision(q,'before','permission'),1);
  assert.throws(()=>separateDecision(q,'unknown','before'));
});
test('an exact response can be relevant to the place alone',()=>{
  const p={need:'x',masks:[2,2,4]},a=[['x','a'],['x','a'],['x']].map(answer);
  const q=separateAt(p,a,answer(['x']));
  assert.equal(q.unknown,false);
  assert.equal(separateDecision(q,'permission','permission'),4);
  assert.equal(separateDecision(q,'permission','pure'),2);
  const z={n:0,yes:0,methods:{}};score(z,q,4);
  assert.deepEqual(z.methods['permission/permission'],[1,0,1,0,1,1,1]);
  assert.deepEqual(z.methods['before/before'],[0,0,0,0,0,1,1]);
});
