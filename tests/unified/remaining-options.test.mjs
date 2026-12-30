import test from 'node:test';
import assert from 'node:assert/strict';
import {answer,proposeQuestions} from '../../src/gsa/factors/transfer-questions.mjs';
import {retainedPredictions,readOptions,positiveChoices} from '../../src/gsa/factors/remaining-options.mjs';
import {controls,rotate,aggregate,accumulate} from '../../scripts/unified/alternative-controls.mjs';

test('rotate the meaning of each action without changing its availability or count',()=>{
  for(let n=1;n<=8;n++)for(let m=1;m<1<<n;m++){
    const a=m<<1;
    for(let j=1;j<=n;j++){
      const t=rotate(a,n,j);
      assert.equal(t%2,0);assert.equal(rotate(t,n,n-j),a);
    }
  }
  assert.equal(rotate(1,4,1),1);assert.equal(rotate(6,3,1),12);
});
test('an unanticipated reading stays a hypothesis even if a permitted action remains',()=>{
  const t=[answer(['x']),answer(['y']),answer(['x','z'])];
  const ids=retainedPredictions(t,answer(['x','y']),'x');
  assert.deepEqual(ids,[0]);assert.deepEqual(positiveChoices([1,2,2,4,4,8]),[2,4]);
  assert.deepEqual(readOptions([1,4,4],ids),{best:1,positive:[4],lost:true});
  assert(!readOptions([1,4],[]));
});
test('the address and the row controls independently sever distinct links',()=>{
  const rows=[[['act'],['act'],[]],[[],[],['act']]];
  const {questions,expected}=proposeQuestions(rows,{probes:[0],moves:[1,2]});
  const r=controls(questions[0],expected[0],answer(['act']),2);
  assert.deepEqual(r.results.forced,[2]);
  assert.deepEqual(r.results.rotatedPositive,[4]);
  assert.deepEqual(r.results.swappedPositive,[4]);
  const a={n:0,yes:0,unanticipated:0,positiveGains:0,positiveLosses:0,means:{},absence:{}};
  accumulate(a,r,2);
  assert.equal(a.means.fair,1);assert.equal(a.means.uniform,.5);assert.equal(a.means.swapped,0);
  const b=aggregate([{sets:1,expected:1,available:1,missing:0,distinct:1,missingDistinct:0,common:0,right:0,
    groups:{some:a},byNeed:{act:a}}]);
  assert.equal(b.groups.some.vsUniform.net,.5);assert.equal(b.groups.some.vsShifted.net,1);
});
