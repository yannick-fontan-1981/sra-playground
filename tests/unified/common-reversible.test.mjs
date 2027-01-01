import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset,archive} from '../../scripts/unified/reversible-verdict.mjs';
const v=read(archive),t=read(asset);
test('on the exposed factor contrast only the conjunction changes the score',()=>{
  assert.deepEqual(v.cells,[{j:194,index:24,family:'detour',law:'forward',levels:[0,0,0,1],
    interaction:1,exclusive:true}]);
  assert.equal(v.direct,true);
  assert.deepEqual(v.versus.single.pairs,{gains:14,losses:0});
  for(const x of [194,195]){
    const [p,r]=['model','without'].map(n=>t.runs[n].rows[x]);
    const before=x===194?4:3;
    assert.deepEqual(p.steps.slice(0,before),r.steps.slice(0,before));
    assert.notDeepEqual(p.steps[before],r.steps[before]);
    const change=v.gestures.find(t=>t.j===x&&t.k==='without');
    assert.deepEqual([change.firstProjection,change.at],[4,before+1]);
    assert.equal(p.events[3].uncertain.chosen.length,0);
    assert.deepEqual(p.events[3].uncertain.bounds.map(t=>[t.length,t.conditions.length]),
      [[5,1],[5,1],[5,1],[5,1],[7,0]]);
    assert.equal(p.steps.length,10);
    assert(p.result.credit&&!r.result.credit);
    assert(t.runs.single.rows[x].result.credit);
  }
});
test('a paired appearance changes neither the denominator nor the measured resolution',()=>{
  assert.equal(v.trials,6400);
  assert.equal(v.actions,36086);
  for(const n of Object.keys(t.runs)){
    const r=t.runs[n].rows;
    for(let j=0;j<r.length;j+=2)assert.equal(r[j].result.credit,r[j+1].result.credit);
    assert.equal(v.summary[n].all.success,2*v.summary[n].all.both);
  }
  assert.equal(v.slices.all.possible,137);
  assert.equal(v.slices.all.data.model.both,126);
  assert.equal(v.slices.ambiguous.possible-v.slices.ambiguous.data.model.both,10);
  assert(v.labels[162].within&&!t.runs.model.rows[162].result.credit);
});
