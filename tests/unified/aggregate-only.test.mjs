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

test('projection statistics count the union by question and disclose no source identities',async()=>{
  const {materialCoverage}=await import('../../src/gsa/factors/variations/situations.mjs');
  const a=materialCoverage(),b=materialCoverage();
  a.compatible[180]=a.exclusive[180]=a.confirmed[180]=1;
  b.compatible[180]=b.compatible[181]=1;
  const rows=[a,b].map(t=>({learning:{projectionUsage:t}}));
  const all=aggregateOnly(rows,2);
  assert.equal(all.projections.length,14);
  assert.deepEqual(all.projections[1],{compatible:2,exclusive:1,confirmed:1,altered:0});
  assert.equal(all.projections[0].compatible,0);
  assert.throws(()=>aggregateOnly([rows[0],{learning:{}}],2));
  b.confirmed[181]=1;
  assert.throws(()=>aggregateOnly(rows,2));
  b.confirmed[181]=0;b.compatible[0]=42;
  assert.throws(()=>aggregateOnly(rows,2));
});
