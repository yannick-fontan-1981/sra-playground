import test from 'node:test';
import assert from 'node:assert/strict';
import {capacity,study} from '../../scripts/unified/condition-resolution.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';

test('one exact winning offer gives a ceiling below one when it shares a description with losers',()=>{
  const rows=[{win:true,x:2},{win:false,x:2},{win:false,x:0}];
  const constant=capacity(rows,()=>true),view=capacity(rows,t=>t.x);
  assert.equal(constant.upper,1/3);
  assert.equal(view.upper,.5);assert(!view.guaranteed);
  assert.equal(view.conflict,1);assert.equal(view.pairs,1);
  rows.push({win:true,x:4});
  assert(capacity(rows,t=>t.x).guaranteed);
  assert.equal(capacity([],()=>true).upper,0);
});
test('a finer description never makes the best label-informed decision worse on the same offers',()=>{
  const {rows,summary}=study();
  assert.equal(digest(rows),summary.proof);
  assert.deepEqual(summary,read(evidence+'U457b-resolution.json'));
  for(const r of rows)for(const [a,b]of [['first','chain'],['chain','sweep'],['afterFirst','afterChain'],
      ['afterChain','afterSweep'],['afterSweep','both'],['sweep','both']]){
    assert(r.stats[a].upper<=r.stats[b].upper);
    assert(r.stats[a].conflict>=r.stats[b].conflict);
  }
  const labels=read(evidence+'U453b-conditions.json').prior.all.by;
  for(const k of ['first','chain','sweep'])
    assert(labels[k].hits<=summary.all.prior[k].upper);
  assert.equal(summary.all.stats.frame.conflicting,0);
});
