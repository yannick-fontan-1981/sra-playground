import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {contrast} from '../../scripts/unified/observer-effects.mjs';

const path='docs/unified/evidence/';
const record=()=>read(path+'U594q-checked.json.gz');

test('Native triplets verify the same gestures with and without testimony at fixed access',()=>{
  const proof=contrast(record());
  assert.deepEqual(proof,read(path+'U594r-effects.json'));
  assert.equal(proof.replayed,2370);
  for(const {effects,combined,listening,passing} of proof.contrasts){
    assert.equal(effects.length,5);
    for(const v of [combined,listening,passing])assert.deepEqual(v,{changed:0,gained:0,lost:0});
    assert(effects.every(x=>x.passing.sameReplay&&x.listening.sameReplay));
  }
  assert.deepEqual(proof.contrasts.map(x=>[x.counts.used,x.counts.fromOther]),[[0,0],[4,16],[4,13]]);
});
test('Reject unverifiable attribution, repeated arms, missing decisions or broken native alignment',()=>{
  for(const alter of [
    v=>v.checks[4].results[0].witnesses.accepted++,
    v=>v.checks[5].results[0].choices.pop(),
    v=>v.checks[2].results[0].physical='f'.repeat(64),
    v=>v.checks[0].mode=v.checks[1].mode,
    v=>v.replayed--,
    v=>v.checks[0].results[1].code=v.checks[0].results[0].code
  ]){
    const v=record();alter(v);assert.throws(()=>contrast(v));
  }
});
test('A changed trajectory and a changed score are two different claims',()=>{
  const v=record();v.checks[2].results[0].hash='0'.repeat(64);
  assert.deepEqual(contrast(v).contrasts[0].passing,{changed:1,gained:0,lost:0});
});
