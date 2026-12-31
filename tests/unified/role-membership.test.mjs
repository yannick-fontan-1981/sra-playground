import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';

function audit(k){
  const a=read('docs/unified/evidence/'+k+'-roles.json.gz');
  const p=a.pairs.find(r=>r.a==='selective'&&r.b==='directSelective');
  assert.deepEqual(p.changes,[]);
  assert.deepEqual(p.interpretations,[]);
  for(const arm of a.arms)for(const row of arm.rows){
    assert.equal(row.decisions.length,row.replay);
    assert(row.maxBranches<=32);
  }
  return Object.fromEntries(a.arms.map(arm=>[arm.key,arm]));
}
test('The second selection is necessary for an exclusion on the disclosed opening',()=>{
  const x=audit('U646b');
  assert.equal(x.unpriced.rows[0].laws.length,3);
  const r=x.selective.rows[0];
  assert.deepEqual(r.trials.map(t=>[t.status,t.prior,t.left]),[
    ['reclassified',4,2],['reassigned',2,1],['narrowed',5,3],['narrowed',3,1]]);
  assert.equal(x.noAnalogy.rows[0].hash,x.initial.rows[0].hash);
  assert.equal(x.noDiscrimination.rows[0].hash,x.initial.rows[0].hash);
  assert.equal(r.laws.length,2);
  assert.equal(r.won,0);
});
test('Reciprocal readings restore the same count without equalizing the learned laws',()=>{
  const r=audit('U646c').selective.rows;
  assert.equal(r.length,11);
  assert(r.every(t=>t.laws.length===2));
  assert.equal(r.filter(t=>t.laws.some(k=>k.length===1)).length,6);
});
test('The added check can still lose an existing level on a separate admission',()=>{
  const x=audit('U646d');
  assert.deepEqual([x.initial.won,x.reassignment.won,x.selective.won],[41,40,40]);
  const t=x.selective.rows.find(v=>v.code==='SS08');
  assert.deepEqual(t.trials.map(r=>[r.index,r.status]),[[102,'retained'],[103,'selected']]);
});
