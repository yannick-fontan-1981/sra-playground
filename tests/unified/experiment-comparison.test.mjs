import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';
const source='538844f64c6e38ff2cc98011fedb3d2a26a65afb';
const study=tag=>{
  const x=read('docs/unified/evidence/'+tag+'-projects.json.gz');
  assert.deepEqual([...new Set(Object.values(x.sources))],[source]);
  const pairs=verifyComparison(x);
  assert(pairs('stock','stockDirect').differences.every(t=>t.equal&&t.review));
  return {x,pairs,metrics:k=>x.arms[k].metrics};
};
test('U677 distinguishes a useful change of position from a possible loss of loose stock',()=>{
  const {x,pairs}=study('U677b'),arms=x.arms;
  const record=k=>arms[k].records.find(r=>r.code==='SS10');
  const baseline=record('stock'),events=x.observations[baseline.trace];
  assert.equal(Object.values(arms).reduce((n,t)=>n+t.metrics.actions,0),26482);
  for(const k of ['relocate','holdStudy','stock','stockDirect','stockSimple','noThreat','quietStock'])
    assert.deepEqual([arms[k].metrics.won,arms[k].metrics.actions],[56,2733]);
  assert(pairs('relocate','stock').differences.every(t=>t.equal));
  assert.equal(arms.earlyRoles.metrics.won,49);
  for(const k of ['removePressure','pricedShift']){
    assert.equal(arms[k].metrics.won,52);
    assert.equal(record(k).won,0);
  }
  const e=events.filter(t=>[3,4].includes(t.i));
  assert.deepEqual(e.map(t=>t.after.receipt.compatible),[[0,1,2],[1]]);
  assert.deepEqual(e.map(t=>t.prior.commitment.status),['preserved','preserved']);
  for(const v of e){
    const rows=v.prior.commitment.loss.rows;
    assert(rows.some(t=>t.moved));
    assert(rows.every(t=>!t.removal));
  }
  const alternative=record('pricedShift');
  assert.deepEqual(x.sequences[alternative.hash],x.sequences[baseline.hash].slice(0,4));
  const spent=alternative.projections.filter(t=>t.commitment?.alternative);
  assert.deepEqual(spent.map(t=>t.commitment.alternative.expanded),[12000,12000]);
  assert.deepEqual(spent.map(t=>t.allowance.edges-t.after.edges),[84000,84000]);
  assert.equal(alternative.projections.at(-1).after.edges,0);
});
