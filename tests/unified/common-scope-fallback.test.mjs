import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/scope-relay-verdict.mjs';
import {arms} from '../../scripts/unified/scope-relay.mjs';

test('all admissions with a model action finish in the model, the other runs start in the reference',()=>{
  const {items,report}=read(asset);
  assert.equal(items.length,80);
  for(const arm of arms){
    const a=report.stats[arm].all;
    assert.deepEqual([a.full,a.won,a.modelLevels,a.tailLevels,a.abstentions,a.afterSteps,a.used],
      [40,270,38,232,34,0,0]);
    assert.deepEqual([a.modelSteps,a.tailSteps,a.steps,a.undo,a.reset],[483,6598,7081,3,0]);
    for(const {result:r}of items.filter(t=>t.arm===arm)){
      assert.equal(r.delegated>0,!r.modelSteps);
      if(r.modelSteps){
        assert(!r.hand);
        assert.deepEqual(r.retention,{});
        assert.equal(r.won,r.modelCredits);
        assert.equal(r.hash,r.proof.hash);
      }else assert.equal(r.hand.at,1);
    }
  }
  assert(Object.values(report.audit).every(x=>Object.keys(x.changes).length===0));
});
