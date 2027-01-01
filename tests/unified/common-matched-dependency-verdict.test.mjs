import assert from 'node:assert/strict';
import test from 'node:test';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {asset,verdict} from '../../scripts/unified/matched-dependency-verdict.mjs';
test('the two observed effects only recover credits jointly, with or without the terrain list',()=>{
  const data=read(asset),r=verdict(data);
  assert.deepEqual(r,data.report);
  assert.deepEqual(r.initial.conditions,{episode:true,gate:true,actor:false,observed:1,conversions:1});
  assert.equal(r.distinct,8);
  assert.deepEqual(r.interactions,{witnessed:5,unknown:5,interactionWithTerrain:0,
    jointTerrain:0,gateTerrain:0,conversionTerrain:0,terrain:0});
  const v=r.cases.SS02;
  for(const t of data.items){
    const q=t.result,a=v[t.arm],e=q.history.preparation.intervention;
    const positive=e.gate&&e.conversion;
    assert.equal(a.won,positive?8:3);
    assert.equal(a.firstGesture,positive?96:null);
    assert.equal(q.history.decisions,data.items.find(x=>x.arm===(positive?'joint':'bare')).result.history.decisions);
  }
  const a=data.items.findIndex(t=>t.arm==='surface'),item=data.items[a];
  item.result.history.examined.after.conditions.gate=true;
  data.index.receipts[a]=item.seal=digest(item.result);
  assert.throws(()=>verdict(data),assert.AssertionError);
});