import assert from 'node:assert/strict';
import test from 'node:test';
import {asset,diagnose} from '../../scripts/unified/passage-results.mjs';
import {verify,readArchive} from '../../scripts/unified/passage-trials.mjs';
const data=readArchive(asset);
const batch=(arm,tier)=>data.series.find(x=>x.arm===arm&&x.tier===tier).results;

test('every sealed forecast replays in a separate machine and every case retains its original status',()=>{
  const r=diagnose(verify(data));
  assert.deepEqual(r.scope,{n:120,feasible:84,unresolved:0,fixed:16,required:68});
  for(const row of data.series)for(const entry of row.results){
    assert.equal(entry.receipt.discrepancy,null);
    assert.equal(entry.receipt.solved,entry.offer);
  }
  for(const [tier,x]of Object.entries(r.tiers)){
    const m=x.all.metrics;
    assert.equal(m.composed.wins,84);
    assert.equal(m.prior.wins,tier==='tight'?83:84);
    assert.equal(m.walking.wins,0);
    assert.equal(x.all.exclusive,0);
    assert.equal(x.all.interaction,0);
    assert.equal(x.all.versus.direct.identical,240);
    const other=batch('direct',tier);
    for(const [i,t]of batch('composed',tier).entries()){
      assert.deepEqual(t.predictions,other[i].predictions);
      assert.deepEqual(t.receipt,other[i].receipt);
    }
  }
});
test('one smaller-budget case shows a saving from placement and a separable effect of preserving access',()=>{
  const i=2*28,get=a=>batch(a,'tight')[i];
  assert.equal(data.worlds[28].kind,'fill');
  assert.equal(get('prior').summary.cut,'development-budget');
  assert.equal(get('composed').commands.length,data.bounds[28][0].length);
  assert.deepEqual(get('composed').commands,get('released').commands);
  assert.deepEqual(['composed','released','prior'].map(a=>get(a).spent.search),[48,300,2400]);
  assert.deepEqual(get('composed').summary.stages.map(t=>t.length),[14,8,10]);
  assert.equal(get('composed').receipt.permanent,1);
});
test('the blocked actuator costs more to investigate, including on both appearances',()=>{
  const r=diagnose(data);
  for(const tier of Object.values(r.tiers)){
    const m=tier.strata.pinned.metrics;
    assert.equal(m.composed.wins,0);
    assert.deepEqual([m.composed.search,m.prior.search],[4344,2287]);
    assert(m.composed.edges>m.prior.edges);
  }
});