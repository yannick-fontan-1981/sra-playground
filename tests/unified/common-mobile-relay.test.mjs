import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/mobile-relay-verdict.mjs';

const {items,report:r}=read(asset);
test('a full fallback does not convert delegated wins into new model wins',()=>{
  for(const [arm,n,v] of [['model',7,46],['without',6,38]]){
    const t=r.stats[arm].all;
    assert.equal(t.modelStarts,n);
    assert.equal(t.modelLevels,v);
    assert.equal(t.tailLevels,270-v);
    assert.equal(t.modelSteps+t.tailSteps,t.steps);
    assert.equal(t.full,40);
    assert(!t.added&&!t.lost&&!t.afterSteps&&!t.used&&!t.released);
    for(const {result:z}of items.filter(x=>x.arm===arm)){
      assert.equal(z.modelSteps?z.delegatedCredits:z.modelCredits,0);
      assert.equal(z.modelCredits+z.delegatedCredits,z.won);
    }
  }
});
test('only the new activation changes an actual trajectory vs previous F',()=>{
  assert.deepEqual(Object.keys(r.audit).filter(k=>Object.keys(r.audit[k].prior).length),['DIM6']);
  const v=r.audit.DIM6.prior.model;
  assert.deepEqual([v.at,v.changeInModel,v.changeInHelp,v.delta],[32,8,-8,0]);
  assert.equal(r.stats.model.all.steps-r.stats.without.all.steps,15);
});
