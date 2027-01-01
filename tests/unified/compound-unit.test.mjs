import test from 'node:test';
import assert from 'node:assert/strict';
import {proposedUnits} from '../../src/gsa/knowledge/common/compound-unit.mjs';
import {observeMarks} from '../../src/gsa/knowledge/common/symbol-observations.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {cfg,arms} from '../../scripts/unified/unit-study.mjs';
import {start,frame,views} from '../../scripts/unified/correspondence-world.mjs';
import {episode,replay} from '../../scripts/unified/correspondence-episode.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';

const meter={assess:()=>true},menu=[1,2,3,4];
const frames=(...sizes)=>sizes.map(([a,b])=>({a,b}));
test('two longer spans license a common width but do not prove an interior',()=>{
  const set=frames([18,5],[27,5],[36,5],[15,6],[18,7]);
  assert.deepEqual(proposedUnits(set,meter),[
    {axis:0,size:[9,5],support:[18,27],isolated:0,basis:'common-divisor'}]);
  assert.deepEqual(proposedUnits(frames([9,5],[18,5]),meter),[]);
  assert.deepEqual(proposedUnits(frames([13,5],[15,5]),meter),[]);
  assert.deepEqual(proposedUnits(frames([9,5],[9,5],[18,5],[27,5]),meter),[]);
  assert.equal(proposedUnits(set,{assess:()=>false}),undefined);
});
test('an absent unit is reconstructed in two orientations and scales',()=>{
  for(const size of [5,7])for(const [axis,view]of views.entries()){
    const s=scan(frame(start({...cfg,size}),view));
    const read=(key,m=meter)=>observeMarks(s,menu,m,arms[key].terms);
    for(const arm of ['previous','single'])assert.equal(read(arm).lack,'no-arrangement');
    const {partition,report}=read('model');
    assert.deepEqual(partition,{axis,size:[size,size],support:[2*size,3*size],isolated:0,
      basis:'common-divisor'});
    assert.equal(report.links.length,4);
    assert.deepEqual(report.words.map(t=>t.symbols.length),[6,2,3,2,3,3,2,3,2,6]);
    assert.deepEqual(report.focus,{word:1,affected:[0,1]});
    assert(!('partition' in report));
    assert.equal(read('model',{assess:n=>!n}).lack,'sensor-budget');
  }
});
test('the same arithmetic does not supply a missing selection or links',()=>{
  for(const c of [12,13]){
    const plane=frame(start(cfg),'horizontal').map(r=>r.map(x=>x===c?0:x));
    assert.equal(observeMarks(scan(plane),menu,meter,arms.model.terms).lack,'no-arrangement');
  }
});
test('the detached model supplies the cut before acting and the host replays it',async()=>{
  const {createCommon}=await detached('term-inquiry');
  const world={...cfg,control:'lag'};
  const r=episode(world,'horizontal',createCommon,arms.model);
  assert.equal(r.credit,true);
  assert.equal(r.detail[0].partition.isolated,0);
  assert.equal(r.detail[0].installed,false);
  replay(world,'horizontal',r);
});