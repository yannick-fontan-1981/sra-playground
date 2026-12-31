// No new admissions. Verify exact effect of the source separation and
// rerun of the narrower historical withdrawal with its own host.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {read,save,digest,sum} from './harness.mjs';
import {openCode,registry} from './discovery-roster.mjs';
import {verify} from './address-qualification.mjs';
import {frozenBatch} from './open-batches.mjs';

const base='docs/unified/evidence/';
const v=verify(base+'U728b-privation.json.gz');
const previous=verify(base+'U711b-address.json.gz');
assert.deepEqual(v.map(t=>t.arm),['reference','borrowwatch','borrow','borrowlocal','borrowalways']);
for(const r of v){
  assert.equal(r.history,'itinerary');
  assert.equal(r.manifest.source,'b690eaf06d2f0734cd7c1e0a94dd7f531655f255');
  const old=previous.find(t=>t.arm===r.arm&&t.history===r.history);
  assert.deepEqual(r.records.map(t=>t.code),old.records.map(t=>t.code));
  for(const [i,record]of r.records.entries()){
    openCode(record.code);
    for(const k of ['won','cost','steps','view','hash','physical','memoryDigest','reached','advice','events'])
      assert.deepEqual(record[k],old.records[i][k],k);
  }
}
console.log('Matched V',v.map(r=>[r.arm,sum(r.records,t=>t.won),sum(r.records,t=>t.steps.length)]));
const [output=base+'U728b-unchanged.json.gz',root]=process.argv.slice(2);
const old=read(base+'U723b-coexistence.json.gz').items.filter(t=>t.arm==='placement');
function entry(t){
  assert.equal(t.arm,'placement');
  const {origin,source,result}=t;
  assert.deepEqual(origin,openCode(result.code));
  assert.equal(result.hash,digest(result.steps));
  return {origin,source,hash:result.hash,won:result.won,steps:result.steps.length,
    replay:digest(result.proof),claims:digest(result.events),data:digest(result.data)};
}
if(root){
  assert(!existsSync(output));
  const {index,items}=frozenBatch(root,['placement']);
  const proofs=items.map(entry);
  save(output,{index,proofs});
}
const {index,proofs}=read(output);
assert.equal(index.source,'ac3d147febb779c0310f0bc9f31abe3d82abd7b3');
assert.equal(index.receipts.length,registry.length);
assert.equal(proofs.length,registry.length);
for(const [i,t]of registry.entries()){
  const before=entry(old.find(z=>z.origin.code===t.code));
  const after=proofs[i];
  assert.equal(after.source,index.source);
  assert.deepEqual(after,{...before,source:index.source});
}
console.log('Unchanged',proofs.length,sum(proofs,t=>t.steps),sum(proofs,t=>t.won));
