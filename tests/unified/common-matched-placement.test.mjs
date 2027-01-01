import assert from 'node:assert/strict';
import test from 'node:test';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {asset,verdict} from '../../scripts/unified/matched-placement-verdict.mjs';

test('the complete prefix is necessary to interpret an intervention on the placement relation',()=>{
  const data=read(asset),report=verdict(data),v=report.cases.SS02;
  assert.deepEqual(report,data.report);
  assert.deepEqual(report.interactions,{continuityAndRest:0,entryAndPlacement:0});
  assert.equal(v.carry.firstGesture,52);
  assert.equal(v.placement.firstQuestion,95);
  assert.equal(v.placement.firstGesture,96);
  assert(v.placement.equalToKeep&&!v.placement.equalDecisions);
  for(const k of ['carry','placement','all','floorless'])assert.equal(v[k].won,8);
  for(const k of ['rest','destination','motion','unrestricted','none']){
    assert(v[k].equalToErase);assert.equal(v[k].won,3);
  }
  const j=data.items.findIndex(x=>x.arm==='placement'),item=data.items[j];
  item.result.history.examined.after.properties.push('entry');
  data.index.receipts[j]=item.seal=digest(item.result);
  assert.throws(()=>verdict(data),assert.AssertionError);
});