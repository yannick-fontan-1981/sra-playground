import assert from 'node:assert/strict';
import test from 'node:test';
import { study } from '../../scripts/unified/treatments.mjs';
import { preset,treatment } from '../../scripts/unified/restrict.mjs';
import { configuration } from '../../src/gsa/unified.mjs';
import { ablate } from '../../src/gsa/ablation.mjs';

test('each pair of withdrawals is applied to the same revised programme and memory',()=>{
  const specification=study('qualified'),base=configuration('coupledtrace');
  assert(base.relativeWalk&&base.remoteTrace&&base.episodes&&base.compartments&&base.edgeContinuity);
  assert.deepEqual(base.teachers,[]);
  assert.equal(specification.cases.length,96);
  for(const [i,[code,view,modes]]of specification.groups.entries()){
    const [c,v,[a,b]]=specification.factors[i];
    assert.deepEqual([c,v],[code,view]);
    for(const [j,mode]of modes.entries()){
      assert.equal(treatment(mode),'reliable');
      const omitted=[[a,b],[b],[a],[]][j];
      assert.deepEqual(configuration(preset(mode)),omitted.length?ablate(base,omitted):base);
    }
  }
  assert.throws(()=>configuration('withoutnotreal'));
});
