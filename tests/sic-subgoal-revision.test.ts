import assert from 'node:assert/strict';
import test from 'node:test';
import { recordTransition, repeatedReturns, reviseSubgoal, type TransitionMemory } from '../src/sic/subgoal-revision.ts';

test('repeated native outcomes invite a distinct command while retaining the original as fallback', () => {
  const memory:TransitionMemory={};
  for(const reference of ['r1','r2','r3'])recordTransition(memory,'walk',{observation:'same',reference});
  const result=reviseSubgoal(['walk','walk','new'],memory,x=>x,['root']);
  assert.equal(result.choice,'new');
  assert.deepEqual(result.evidence,['root','r1','r2','r3']);
  assert.deepEqual(reviseSubgoal(['walk'],memory,x=>x,['root']),{choice:'walk'});
  assert.deepEqual(reviseSubgoal(['walk','new'],memory,x=>x,undefined),{choice:'walk'});
});

test('repeated reporting does not create three returns and a divergent result reopens the original command', () => {
  const memory:TransitionMemory={};
  for(const reference of ['r1','r1','r2'])recordTransition(memory,'walk',{observation:'same',reference});
  assert.equal(repeatedReturns(memory,'walk'),undefined);
  recordTransition(memory,'walk',{observation:'same',reference:'r3'});
  assert.equal(repeatedReturns(memory,'walk')?.length,3);
  recordTransition(memory,'walk',{observation:'changed',reference:'r4'});
  assert.deepEqual(reviseSubgoal(['walk','new'],memory,x=>x,['root']),{choice:'walk'});
});
