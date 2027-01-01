import assert from 'node:assert/strict';
import test from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {asset,analyze,effects} from '../../scripts/unified/matched-component-verdict.mjs';

test('inference, action evidence and counters do not explain the recovered credits',()=>{
  const data=read(asset),r=analyze(data);
  assert.deepEqual(r,data.report);
  const zero=[0,0,0,0];
  assert.deepEqual(r.effects,{inferences:zero,evidence:zero,other:[5,5,5,5],
    inferencesByEvidence:[0,0],threeWay:0,counters:[0,0],stateByCounters:0});
  const q=r.cases.SS02;
  assert.equal(q.neither.firstGesture,52);
  assert.equal(q.keep.firstGesture,96);
  assert.equal(q.counters.firstGesture,null);
  assert.equal(q.original.won,q.keep.won);
  assert.equal(q.original.sameQuestions,false);
});
test('interaction is signed when an additional ability works only in combination',()=>{
  const t=effects({keep:1,erase:0,inference:0,evidence:0,union:0,neither:0,rest:0,
    other:0,original:0,counters:0});
  assert.equal(t.threeWay,1);
  assert.equal(t.stateByCounters,-1);
});