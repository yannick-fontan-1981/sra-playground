import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';

function study(tag,sha,key,direct){
  const x=read('docs/unified/evidence/'+tag+'-projects.json.gz');
  const compare=verifyComparison(x);
  assert.deepEqual([...new Set(Object.values(x.sources))],[sha]);
  assert(compare(key,direct).differences.every(t=>t.review&&t.equal));
  return {x,arms:x.arms,compare};
}
const first='14f5f30acc2b1eb3a9f731df0c0f3c1a6ee3107e';
test('U669 distinguishes the collective observation from the decision to spend a walk',()=>{
  const {x,arms,compare}=study('U669b',first,'collectiveSpan','directSpan');
  const at=(key,code)=>arms[key].records.find(r=>r.code===code);
  const methods=['population','measuredSpan','individualSpan','collectiveSpan','usualOrder','dropDemolition'];
  assert.deepEqual(methods.map(k=>arms[k].metrics.won),[51,51,43,43,50,51]);
  for(const key of ['measuredSpan','dropDemolition'])
    assert(compare('population',key).differences.every(t=>t.equal));
  assert.deepEqual(compare('collectiveSpan','quietSpan').differences,[]);
  const observed=key=>at(key,'SS06').projections.find(t=>t.at===144);
  const pair=observed('collectiveSpan');
  assert.deepEqual(pair.accessPrice.spans,[4,0]);
  assert.equal(pair.accessPrice.available,3);
  assert.equal(observed('individualSpan').accessPrice.required,3);
  assert.equal(observed('individualSpan').product.first,2);
  assert.equal(pair.product.first,3);
  const s=at('collectiveSpan','SS06'),after=s.projections.at(-1);
  assert.deepEqual(after.gates.slice(-2).map(g=>[g.i,g.condition]),[[270,0],[205,2]]);
  const measurements=x.observations[s.trace].filter(t=>t.prior.price);
  assert.deepEqual(measurements.map(t=>t.i),[144,148]);
  const old=at('population','SS05').projections[0];
  assert.deepEqual(old.product,{intent:'complete',length:24,first:1});
  assert.equal(old.trials[0].expanded,72);
  assert.equal(at('collectiveSpan','SS05').projections[0].product.intent,'expose');
  assert.equal(at('collectiveSpan','SS05').won,0);
  assert.equal(at('usualOrder','SS04').won,7);
});
test('U669 keeps every loss visible even when a variant spends fewer gestures',()=>{
  const {arms,compare}=study('U669d',first,'collectiveSpan','directSpan');
  for(const key of ['collectiveSpan','individualSpan']){
    const delta=compare('population',key);
    assert.deepEqual([delta.gained,delta.lost,arms[key].metrics.finished],[0,40,33]);
    const lost=delta.differences.filter(t=>t.delta<0);
    assert.equal(lost.length,5);
    assert(lost.every(d=>d.code==='SS05'&&d.delta===-8));
  }
});

function interaction(arms,key){
  const [base,a,b,ab]=['population','deferredSpan','regionOnly','regionPlan'].map(k=>arms[k].metrics[key]);
  return ab-a-b+base;
}
const second='311f0a8b26a3d9ef4debf4158b46de9e4a4fca75';
test('U670 both changes are required, direct and withdrawn controls retain separate meanings',()=>{
  const {x,arms,compare}=study('U670b',second,'regionPlan','directRegion');
  assert.equal(interaction(arms,'won'),2);
  assert.equal(interaction(arms,'finished'),0);
  assert.deepEqual(compare('population','regionPlan').differences.filter(t=>!t.equal)
    .map(t=>[t.code,t.delta]),[['SS06',2]]);
  for(const k of ['deferredSpan','regionOnly','aloneRegion','exactRegion','observeRegion','longWalk'])
    assert.equal(arms[k].metrics.won,51);
  for(const k of ['freeRegion','quietRegion']){
    assert.equal(arms[k].metrics.won,53);
    assert(compare('regionPlan',k).differences.every(t=>t.equal&&t.review));
  }
  assert.equal(arms.earlyRegion.metrics.won,45);
  assert.equal(arms.upfrontRegion.metrics.won,52);
  const at=k=>arms[k].records.find(t=>t.code==='SS06');
  const row=at('regionPlan');
  const work=k=>at(k).projections.find(t=>t.at===150).trials.map(v=>v.expanded);
  assert.deepEqual(work('regionPlan'),[12000,1805]);
  assert.deepEqual(work('freeRegion'),[12000,5782]);
  assert.deepEqual(work('longWalk'),[18838]);
  const action=x.observations[row.trace].find(t=>t.i===150);
  const projection=row.projections.find(t=>t.at===150);
  assert.deepEqual(action.prior.project.phases.valuation,projection.passage);
  assert.deepEqual(projection.passage.entries,[266,274]);
  assert.deepEqual(projection.passage.holds,[104]);
  assert.equal(action.prior.project.length,44);
  assert.deepEqual(action.prior.recourse.map(v=>v<0?6:v),
    x.sequences[row.hash].slice(149,193).map(v=>v.action));
  assert.deepEqual(row.proof.reached.slice(4),[193,223]);
});

test('U670 only repeats its local effect where the corresponding situation is reached',()=>{
  const {arms,compare}=study('U670d',second,'regionPlan','directRegion');
  assert.equal(interaction(arms,'won'),12);
  assert.equal(interaction(arms,'finished'),0);
  const pair=compare('population','regionPlan');
  assert.deepEqual([pair.gained,pair.lost],[12,0]);
  assert.deepEqual(pair.differences.filter(t=>!t.equal).map(t=>[t.code,t.view,t.delta]),
    ['palette','vertical','halfturn','transpose','counterclockwise','shift'].map(v=>['SS06',v,2]));
  assert.equal(arms.regionPlan.records.filter(r=>r.code==='SS06'&&r.won===1).length,4);
  assert.deepEqual([arms.regionPlan.metrics.won,arms.regionPlan.metrics.finished],[473,38]);
});
