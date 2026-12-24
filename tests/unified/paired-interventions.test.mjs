import test from 'node:test';
import assert from 'node:assert/strict';
import { classify,score } from '../../scripts/unified/paired-interventions.mjs';

test('paired contrasts distinguish control, stillness and an ambiguous common response',()=>{
  assert.equal(classify([3,0],[0,3]),'different-motion');
  assert.equal(classify([3,0],[3,0]),'same-response');
  assert.equal(classify([3,0],[0,0]),'stopped');
  assert.equal(classify([0,0],[3,0]),'induced');
  assert.equal(classify([0,0],[0,0]),'both-still');
  assert.equal(classify(null,[0,0]),'unknown');
  assert.equal(classify([0,1],null),'unknown');
});
test('an alternate motion is not a credit and a completed factual plan cannot be discarded',()=>{
  const a={code:'a',factualCredit:true,match:'unknown',otherCredit:false,predeclared:true};
  const b={...a,exploring:true,match:'induced',observed:true,expected:true,factualCredit:false};
  const t=score([a,b,{...b,predeclared:false}]);
  assert.equal(t.all.n,3);
  assert.equal(t.predeclared.n,2);
  assert.equal(t.predeclared.original,1);
  assert.equal(t.exploration.n,1);
  assert.equal(t.predictsMovement.reach,1);
  assert.equal(t.all.other,0);
});