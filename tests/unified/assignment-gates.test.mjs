import assert from 'node:assert/strict';
import test from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {review} from '../../scripts/unified/assignment-gates.mjs';

const receipt=tag=>read('docs/unified/evidence/'+tag+'-gates.json.gz');
test('Private gates are paired with complete public actions and all original decisions',()=>{
  const a=receipt('U595g'),b=receipt('U595h');
  assert.equal(a.source,b.source);assert.equal(a.fingerprint,b.fingerprint);
  for(const v of [a,b])assert.deepEqual(review(v),{counts:v.counts,reasons:v.reasons});
  assert.deepEqual(a.reasons,{'non-ordinary':34,open:96,host:6});
  assert.deepEqual(b.reasons,{'no-view':42,open:130,host:62});
  assert.equal(b.records.flatMap(t=>t.gates).filter(g=>g.waiting>0).length,42);
  assert.equal(a.counts.activated,96);assert.equal(b.counts.activated,58);
  assert(a.records.every(t=>t.gates.every(g=>!g.waiting)));
});
test('A change of the historical action proof or the executed guard is rejected',()=>{
  for(const change of [
    v=>v.records[0].stripped='bad',
    v=>v.records[0].gates[0].calls++,
    v=>v.records[1].gates[0].authorized=false,
    v=>v.records[1].gates[0].id=-1
  ]){
    const v=receipt('U595g');
    change(v);assert.throws(()=>review(v));
  }
});
