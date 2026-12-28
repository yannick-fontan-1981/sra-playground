import test from 'node:test';
import assert from 'node:assert/strict';
import {perturbations,orderEvidence,analyzePlan,planEvidence} from '../../src/gsa/factors/plan-tests.mjs';

test('a joint condition with three silent prerequisites is invisible to every pair at rest',()=>{
  const targets=[{weight:2},{weight:1},{weight:4}];
  const plan={initial:0,advance:(s,a)=>s|a.weight,accept:s=>s===7};
  const proof=planEvidence(targets,plan);
  assert.equal(proof.accepted,6);
  assert.equal(proof.covered,true);
  assert.deepEqual(proof.necessary,[0,1,2]);
  assert.deepEqual(proof.removals,[false,false,false]);
  assert.equal(proof.orderMatters,false);
});
test('a shared command can mean two separate occurrences',()=>{
  const proof=planEvidence(['go','fire','go'],{initial:'',advance:(s,a)=>s+a,accept:s=>s==='gofirego'});
  assert.equal(proof.accepted,2);
  assert.equal(proof.orderMatters,true);
  assert.deepEqual(proof.precedence,[]);
  assert.deepEqual(proof.necessary,[0,1,2]);
});
test('an earlier success or unknown terminal cuts off the claimed continuation',()=>{
  const methods={initial:'',advance:(s,a)=>s+a,accept:s=>s==='b'?null:s==='a'||s==='cab'};
  const proof=planEvidence(['a','b','c'],methods);
  assert.equal(proof.reference,null);
  assert.equal(proof.covered,false);
  assert.deepEqual(proof.optional,[1,2]);
  assert.deepEqual(proof.necessary,[]);
  assert.deepEqual(proof.unresolved,[0]);
  assert.deepEqual(proof.shortcuts,[[0]]);
});
test('dropping one action at a time cannot prove necessity under inhibition',()=>{
  const actions=[1,2,3,4];
  const target={initial:'',advance:(s,x)=>s+x,accept:s=>s==='13'||s==='1234'};
  const fast=analyzePlan(actions,target).proof;
  assert.deepEqual(fast.removals,[false,false,false,false]);
  assert.deepEqual(fast.necessary,[]);
  const full=analyzePlan(actions,target,{exhaustive:4}).proof;
  assert.deepEqual(full.optional,[1,3]);assert.deepEqual(full.necessary,[0,2]);
});
test('a missing or ambiguous transition cannot serve as a negative control',()=>{
  const proof=planEvidence([0,1],{initial:0,advance:(s,i)=>s||!i?s+1:null,accept:s=>s===2});
  assert.equal(proof.reverse,null);
  assert.equal(proof.orderMatters,null);
  assert.deepEqual(proof.necessary,[1]);
  assert.deepEqual(proof.unresolved,[0]);
});
test('precedence is a statement only over completed orders',()=>{
  const evidence=perturbations(3).map(seq=>({seq,value:seq.length===3&&seq.indexOf(1)<seq.indexOf(0)}));
  assert.equal(evidence.length,16);assert.equal(perturbations(6,{exhaustive:6}).length,1957);
  const result=orderEvidence(3,evidence);
  assert.deepEqual(result.precedence,[[1,0]]);
  assert.equal(result.rejected,3);
  assert.throws(()=>orderEvidence(3,[...evidence,evidence[0]]));
  assert.throws(()=>orderEvidence(3,[{seq:[2,2],value:true}]));
  assert.throws(()=>orderEvidence(3,[{seq:[3],value:true}]));
  assert.throws(()=>orderEvidence(3,[{seq:[2],value:1}]));
  assert.deepEqual(planEvidence([1,2,3],{},1),{length:3,deferred:true});
});
