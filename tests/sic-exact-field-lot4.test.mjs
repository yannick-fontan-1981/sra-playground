import test from 'node:test';
import assert from 'node:assert/strict';
import current from '../src/sic/exact-field-lot4-reviews.json' with { type: 'json' };
import original from '../src/sic/exact-field-reviews.json' with { type: 'json' };

test('catalogue, pattern, ordered transfer and feedback trial readings are bounded and channel-specific',()=>{
  assert.deepEqual(Object.keys(current).sort(),['GRIL','HANO','MIND','SERI']);
  const used=new Set();
  for(const [game,actions,counts] of [['GRIL',74,[56,69,60]],['SERI',54,[54,54,38]],['HANO',60,[60,60,60]],['MIND',93,[93,93,93]]]){
    for(const [k,field] of ['reason','expectation','result'].entries()){
      const tokens=current[game][field];
      assert.equal(tokens.length,actions);
      assert.equal(tokens.filter(Boolean).length,counts[k]);
      for(const [i,t] of tokens.entries()){
        if(t===null) continue;
        assert.match(t,/^[a-f0-9]{64}$/);
        assert.notEqual(t,original[game]?.[field]?.[i]);
        assert.ok(!used.has(t));
        used.add(t);
      }
    }
  }
  for(const n of [48,62]) assert.ok(Object.values(current.GRIL).every(f=>f[n-1]));
  for(const n of [36,37,38,39,40,50]){
    assert.ok(current.SERI.reason[n-1] && current.SERI.expectation[n-1]);
    assert.equal(current.SERI.result[n-1],null);
  }
});
