import test from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {prepareHistory} from '../../src/gsa/knowledge/common/derive-affinities.mjs';
import {certify} from '../../src/gsa/knowledge/common/observation-support.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {profile,meter} from '../../scripts/unified/relational/comparison.mjs';
import {packet,exercise,oracle,compact,literal} from '../../scripts/unified/relational/relevance.mjs';
const index=profile(),z=packet([[0,1,1],[0,1,1],[1,0,0]]);
const y=packet([[1,0,1],[0,1,1],[0,1,1]]);
const options={checkBlocks:true};
test('different obligations from the same observed roles',()=>{
  const a=exercise(index,z,'identical',options);
  const b=exercise(index,z,'renamable',options);
  assert.equal(a.by,literal);assert.equal(b.by,compact);
  assert.deepEqual(a.value,[[0,1]]);assert.deepEqual(b.value,[[0,1],[0,2],[1,2]]);
  assert.equal(exercise(index,z,'unknown').value,undefined);
  assert.equal(exercise(index,z,'identical',{...options,withdraw:[literal]}).value,undefined);
  assert.equal(exercise(index,z,'renamable',{withdraw:[compact]}).value,undefined);
});
test('recover the possibility of using a different representation',()=>{
  const a=exercise(index,y,'identical',options),b=exercise(index,y,'identical');
  assert.deepEqual(a.value,[[1,2]]);assert.deepEqual(a.value,b.value);
  assert.equal(a.by,compact);assert.equal(b.by,literal);
  assert.equal(a.via,'within-stratum');
  assert.equal(exercise(index,y,'identical',{withdraw:[literal]}).value,undefined);
  assert.deepEqual(exercise(index,y,'identical',{...options,withdraw:[literal]}).value,a.value);
});
test('agreement of a sufficient check with independent renaming on ternary rows',()=>{
  const n=3**4;
  const row=i=>[0,1,2,3].map(k=>Math.floor(i/3**k)%3);
  let allowed=0,refused=0;
  for(let i=0;i<n;i++)for(let j=i;j<n;j++){
    const rows=[row(i),row(j)],g=generation(measure(initialEffort(),{direct:true}),'compare');
    if(certify(rows,g).state==='established'){
      assert.deepEqual(oracle(rows),oracle(rows,true));allowed++;
    }else refused++;
  }
  assert(allowed>0&&refused>0&&allowed+refused===3321);
});
test('withhold unaligned, hypothetical, or future observations',()=>{
  for(const corrupt of [
    a=>a[1].times[1]++,a=>a[1].role=a[0].role,a=>a[2].follow[0]++,
    a=>a[2].channel++,a=>a[1].later=1,a=>a[2].source='forecast',
    a=>delete a[0].values[1],a=>a[1].values.pop(),a=>a[1].frame=null
  ]){
    const rows=structuredClone(y);
    corrupt(rows);
    assert.equal(exercise(index,rows,'identical',options).reason,'unchecked-support');
  }
});
test('the forecast is isolated from mutation and cannot be spent twice',()=>{
  const p=structuredClone(y),cost=meter(),prepared=prepareHistory(index,p,'identical',cost,options);
  assert.equal(cost.report().calls.length,0);
  p[1].values[0]=70;
  prepared.before.expectation[0].conversion='fabricated';
  prepared.before.goal.port.meaning='renamable';
  const out=prepared.perform();
  assert.deepEqual(out.value,[[1,2]]);
  assert.equal(out.steps[0].conversion,'within-stratum');
  assert.equal(out.steps[0].produces.meaning,'identical');
  assert.throws(()=>prepared.perform(),/Stale/);
  const c=meter(),a=prepareHistory(index,y,'identical',c,options);
  c.open();assert.throws(()=>a.perform(),/Stale/);
});
test('no operation spends the reserved opportunity',()=>{
  for(const limits of [{edges:120},{tests:3}]){
    const c=measure({...initialEffort(),...limits});
    const result=exercise(index,y,'identical',options,c);
    assert.equal(result.value,undefined);
    assert(result.cost.left.edges>=32&&result.cost.left.tests>=2);
  }
});
