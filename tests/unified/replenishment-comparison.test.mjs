import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';

function matrix(tag){
  const x=read('docs/unified/evidence/'+tag+'-projects.json.gz');
  assert.deepEqual([...new Set(Object.values(x.sources))],['3eb6756e81a90c80acc56ba91752ecc12f78c1bf']);
  const pairs=verifyComparison(x);
  assert(pairs('relayStores','plainStores').differences.every(t=>t.equal&&t.review));
  const same=(a,b)=>x.arms[a].records.every((r,i)=>x.arms[b].records[i].hash===r.hash);
  const r=(k,n,view='native')=>x.arms[k].records.find(r=>r.code===n&&r.view===view);
  const steps=(...args)=>x.sequences[r(...args).hash];
  const trace=(...args)=>x.observations[r(...args).trace];
  return {x,pairs,same,r,steps,trace};
}

test('U686 investments and a revised extent interact on one native opening',()=>{
  const {x,same,r,steps,trace}=matrix('U686b'),{arms}=x;
  assert.equal(Object.values(arms).reduce((n,v)=>n+v.metrics.actions,0),27978);
  const score=k=>arms[k].metrics.won;
  assert.equal(score('relayStores')-score('deposit')-score('physicalExtent')+score('linkedContact'),1);
  for(const k of ['physicalExtent','stockAudit','closedStores','nearbyOnly','unrankedStores'])
    assert(same('linkedContact',k));
  assert(same('relayStores','quietStores'));
  assert.deepEqual(arms.relayStores.records.filter((r,i)=>arms.linkedContact.records[i].hash!==r.hash)
    .map(t=>[t.code,t.cost]),[['SS07',[41,59,26,75,2]]]);
  const run=r('relayStores','SS07'),m=run.projections.filter(t=>t.resources);
  assert.deepEqual(m.map(p=>[p.at,p.product.length,p.resources.meter.expanded]),
    [[127,69,2389],[129,68,5631],[163,39,707]]);
  assert.deepEqual(m[0].resources.chain.map(t=>[t.available,t.gain]),[[1,1],[1,1],[1,0]]);
  const a=steps('relayStores','SS07'),b=steps('deposit','SS07');
  assert.deepEqual(a.slice(0,162),b.slice(0,162));
  const contrast=trace('relayStores','SS07').find(t=>t.i===162);
  assert.deepEqual(contrast.prior.contactExtent.predicted,[212,211]);
  assert.deepEqual(contrast.after.receipt.compatible,[0,1,5]);
  assert.deepEqual([b[162].action,a[162].action,a[200].level,a[201].level],[3,1,4,5]);
});
