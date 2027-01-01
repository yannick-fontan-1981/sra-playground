import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {source,asset,archive,match} from '../../scripts/unified/paired-surface-verdict.mjs';
import {tasks} from '../../scripts/unified/paired-surface-draw.mjs';
import {sha} from '../../scripts/unified/continuing-draw.mjs';

const packet=read(asset),v=read(archive);
test('both displays and all four laws are paired without hiding the unilateral loss',()=>{
  assert.equal(packet.source,source);
  assert.equal(v.seal,sha(packet));
  assert.equal(v.trials,5120);
  assert.equal(v.actions,27952);
  assert.equal(v.slices.all.possible,137);
  assert.deepEqual(v.versus.single.pairs,{gains:13,losses:1});
  assert.deepEqual(v.versus.single.flips.filter(t=>!t.gain),[{index:24,law:'forward',gain:false}]);
  assert(v.direct);
  assert.equal(v.results.model,v.results.first);
  assert.equal(v.versus.first.commands,90);
  assert.equal(v.versus.permuted.commands,0);
  assert.equal(v.extra.at(-1).comparison.commands,0);
});
test('return tests can contradict precisely the law used for a future choice',()=>{
  const cases=tasks(packet.bases),reader=v.evidence.model;
  assert.equal(reader.followed,142);
  assert.equal(reader.plannedReverse,60);
  assert.equal(reader.inverseDenied,30);
  assert.equal(reader.inverseRight,30);
  assert.equal(reader.reads.filter(t=>!t.offered).length,40);
  assert(reader.reads.filter(t=>!t.offered).every(t=>cases[t.i].family==='ambiguous'));
  for(const [i,actual]of [[0,true],[194,false]]){
    const event=packet.runs.model.rows[i];
    const u=match(event,cases[i],i);
    const trial=u.reads.find(t=>t.reverse);
    assert(trial.identified);
    assert.equal(trial.at,7);
    assert.equal(trial.actual,actual);
    const broken=structuredClone(event);
    broken.events[6].remote.expected=broken.events[6].remote.address;
    assert.throws(()=>match(broken,cases[i],i));
  }
});
