import test from 'node:test';
import assert from 'node:assert/strict';
import {reconsider} from '../../src/gsa/factors/reconsider.mjs';
import {reviewReturn,demandCounts} from '../../src/gsa/factors/demand-policy.mjs';
import {instance} from '../../scripts/unified/demand-scenes.mjs';
import {verify} from '../../scripts/unified/demand-lab.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

test('when to keep a verified continuation and when to retire a prerequisite',()=>{
  const query={price:5,changes:2,remaining:6,allowance:20,uncertain:true};
  const trial=(horizon,cap)=>{
    assert(horizon<=query.remaining&&cap===20);
    return {steps:Array(6).fill({}),cut:false,expanded:7};
  };
  assert.equal(reconsider(query,trial).proof.reason,'reserve');
  for(const variation of [{uncertain:false},{strict:true},{remaining:5}]){
    assert(!reconsider({...query,...variation},trial).proof.replace);
  }
  const unused=()=>assert.fail('should not run');
  assert(!reconsider({...query,changes:0},unused).steps);
  assert(!reconsider({...query,allowance:0},unused).steps);
  assert(!reconsider(query,()=>({cut:true,steps:[{}],expanded:3})).steps);
  assert.throws(()=>reconsider(query,()=>({expanded:50})),/cost/);
});
test('verified state is the source of the rival, not a previously planned placement',()=>{
  const {domain:d,state:s,remaining}=instance('release');
  const ctx={account:{limit:100,used:25},state:s,repairs:1,steps:[{op:{select:1}},{op:{input:2}},{op:{select:0}},
    ...Array.from({length:5},()=>({op:{input:1}}))]};
  const original=structuredClone(ctx.steps);
  const counts=demandCounts();
  const first=reviewReturn(d,ctx,remaining,{},counts);
  assert(!first.replace);
  assert.deepEqual(ctx.steps,original);
  let changed=s;
  for(const {op} of original.slice(0,3))changed=d.shift(changed,op);
  ctx.state=changed;
  const second=reviewReturn(d,ctx,remaining,{},counts);
  assert(second.replace);
  assert(verify(d,changed,ctx.steps,remaining));
  assert(ctx.steps.every(t=>t.op.select==null));
  assert.equal(counts.reviews,2);
  assert.equal(counts.avoided,2);
  assert.equal(counts.reviewCost,ctx.account.used-25);
  assert.equal(counts.peak,ctx.account.used);
});
test('a depleted budget cannot authorize a fresh search at a return',()=>{
  const {domain:d,state,remaining}=instance('irrelevant');
  const ctx={state,steps:[{op:{select:1}},{op:{select:0}}],account:{limit:7,used:6}};
  const stats=demandCounts();
  assert.equal(reviewReturn(d,ctx,remaining,{},stats).reason,'budget');
  assert.equal(ctx.account.used,7);
  assert.equal(reviewReturn(d,ctx,remaining,{},stats).reason,'skip');
  assert.equal(stats.reviewCost,1);
  assert.equal(stats.reviewCuts,1);
  assert.deepEqual(configuration('factoredneedrenewwithoutreviewreturn'),configuration('factoredneedplan'));
});
