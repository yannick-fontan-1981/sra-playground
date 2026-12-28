import test from 'node:test';
import assert from 'node:assert/strict';
import {aggregateOnly} from '../../scripts/unified/graduate-test.mjs';

const facts=(n,extra={})=>({learning:{conjectures:{
  chosen:n,temporal:0,realized:0,refuted:0,credit:0,unknown:n,...extra}}});
test('the diagnostic boundary ignores titles, outcomes and unlisted measurements completely',()=>{
  const full=[facts(3),facts(5),facts(1)];
  const sentinel=()=>{throw Error('forbidden')};
  for(const t of full){
    for(const k of ['code','levels','won','frames'])Object.defineProperty(t,k,{get:sentinel});
    Object.defineProperty(t.learning.conjectures,'receipts',{get:sentinel});
  }
  const output=aggregateOnly(full,3);
  assert.deepEqual(output,{activity:{chosen:9,temporal:0,realized:0,refuted:0,credit:0,unknown:9}});
  assert.deepEqual(aggregateOnly(full.toReversed(),3),output);
  assert.throws(()=>aggregateOnly(full.slice(1),3));
  assert.throws(()=>aggregateOnly([facts(0)],1));
});
test('the diagnostic boundary rejects non-counter payloads before recording a verdict',()=>{
  for(const chosen of ['err',-1,null,[2],true,NaN,Infinity,.7,{hint:'extra'}])
    assert.throws(()=>aggregateOnly([facts(1,{chosen}),facts(2)],2));
  assert.throws(()=>aggregateOnly([facts(Number.MAX_SAFE_INTEGER),facts(1)],2));
});
