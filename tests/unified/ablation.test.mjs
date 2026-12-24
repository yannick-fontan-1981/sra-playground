import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ablate, factors } from '../../src/gsa/ablation.mjs';
import { configuration } from '../../src/gsa/unified.mjs';
import { preset } from '../../scripts/unified/restrict.mjs';
import { study } from '../../scripts/unified/treatments.mjs';

test('remove one or two capabilities without changing any other setting',()=>{
  const b=configuration('generated'),copy=structuredClone(b);
  for(const a of factors){
    const v=ablate(b,[a]);
    assert.notDeepEqual(v,b);
    assert.deepEqual(v,configuration('drop'+a));
    for(const d of factors){
      if(a===d)continue;
      const w=ablate(v,[d]);
      assert.notDeepEqual(v,w);
      assert.deepEqual(w,ablate(b,[d,a]));
    }
  }
  assert.deepEqual(b,copy);
  for(const key of ['drop','drop__proto__','dropreserveplusreserve','droparbitrary'])
    assert.throws(()=>configuration(key));
});
test('each four-way comparison has matched settings and an explicit reference',()=>{
  for(const name of ['cooperation','inheritance','reacquisition','induction']){
    const {cases,groups,factors,reference}=study(name);
    for(const [i,[c,v,arms]]of groups.entries()){
      assert.equal(new Set(arms).size,4);
      for(const p of [...arms,reference]){
        assert(cases.some(t=>t[0]===c&&t[1]===v&&t[2]==='counted-'+p));
        assert.deepEqual(configuration(preset(p)).teachers,[]);
      }
      if(name==='cooperation'){
        const [a,b]=factors[i][2],x=arms.map(p=>configuration(preset(p)));
        assert.deepEqual(x[0],ablate(x[1],[a]));
        assert.deepEqual(x[0],ablate(x[2],[b]));
        assert.deepEqual(x[3],configuration('generated'));
      }
    }
  }
});
