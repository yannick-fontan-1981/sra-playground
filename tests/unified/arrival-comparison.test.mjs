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
