import test from 'node:test';
import assert from 'node:assert/strict';
import {prior} from '../../scripts/unified/widening-prior.mjs';
import {readings} from '../../scripts/unified/widening-views.mjs';
import {verifyViews,isolateViews,theory} from '../../src/gsa/factors/contrast-views.mjs';
import {verify,isolate} from '../../src/gsa/factors/inquiry-methods.mjs';

test('exact and weaker hypotheses jointly satisfy the description order for every pair of words',()=>{
  const permitted=theory().map(t=>JSON.stringify(t.answers));
  const found=new Set();
  const words=Array.from({length:27},(_,n)=>[n%3,Math.floor(n/3)%3,Math.floor(n/9)]);
  for(const predicted of words)for(const observed of words){
    const r=verifyViews({predicted,observed},verify);
    assert.equal(r.exact,verify({predicted,observed}));
    found.add(JSON.stringify(Object.values(r.implications)));
  }
  assert.deepEqual([...found].sort(),permitted.sort());
});
test('failure to establish exact equality cannot be repaired by discarding the labels or order',()=>{
  const r=verifyViews({predicted:[0,0,1],observed:[2,1,1]},verify);
  assert.equal(r.exact,false);
  assert.deepEqual(r.implications,{exact:false,namesFree:false,orderFree:false,bothFree:true});
  assert.equal(verifyViews({predicted:[0],observed:[null]},verify).exact,null);
  assert.equal(verifyViews({predicted:[],observed:[]},verify).exact,null);
});
test('intervening factors must be isolated before a response can be reinterpreted',()=>{
  const cases=[{factors:[1,2],observed:['a','b','b']},
    {factors:[1,3],observed:['b','a','a']},{factors:[4,5],observed:['a','a','a']}];
  const original=structuredClone(cases);
  const r=isolateViews({cases},isolate);
  assert.equal(r.length,1);
  assert.deepEqual(r.map(({equality,...item})=>item),isolate({cases}));
  assert(r[0].changed&&r[0].equality.implications.namesFree);
  assert.deepEqual(cases,original);
  cases[2].observed[0]=undefined;assert.equal(isolateViews({cases},isolate),undefined);
});
test('account for both modes of questioning, and never reclassify a protected fact',()=>{
  const {contracts}=prior();
  const result=readings(contracts);
  assert.equal(result.direct.length,187);assert.equal(result.indirect.length,20);
  for(const r of result.indirect){
    assert.equal(r.status,'hypothetical');
    assert(r.arguments.some(t=>t.kind==='read-only'));
  }
  const key=t=>[t.from,t.to,t.formula,t.method].join('/');
  assert.deepEqual([...result.direct,...result.indirect.map(t=>t.contract)].map(key).sort(),
    contracts.map(key).sort());
});
