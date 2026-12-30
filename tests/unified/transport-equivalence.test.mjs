import test from 'node:test';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {read} from '../../scripts/unified/harness.mjs';
import {sources} from '../../scripts/unified/transport-reader.mjs';
import {core,equivalences} from '../../scripts/unified/transport-equivalence.mjs';

test('the three incompatible commitments reduce to the same anonymous residual by forced choices',()=>{
  const got=equivalences();
  assert.deepEqual(got,read('docs/unified/transport/equivalences.json'));
  const {PICO,THER,ZIPP}=got.shortages;
  assert.deepEqual(PICO.initial.needs,[98,99]);
  assert.deepEqual(PICO.initial.offers,[99]);
  assert.deepEqual(THER.available,[7,8]);
  assert.equal(THER.required,3);
  assert.equal(THER.forced.length,5);
  assert.deepEqual(ZIPP.forced,[[11,10]]);
  assert.deepEqual(ZIPP.residual.needs,[5,1]);
  for(const x of [PICO,THER,ZIPP])assert.deepEqual(x.signature,[[0],[0]]);
  const {PICO:p,HANO:h}=got.recoveries;
  assert.deepEqual([p.drop,p.occupied,p.recovered],[5,20,336]);
  assert.deepEqual(p.counts,[5,4,3,5]);
  assert.deepEqual([h.forecast,h.drop,h.recovered],[3,6,8]);
  assert.deepEqual([h.outgoing,h.incoming],[0,2]);
  assert.deepEqual(h.counts,[1,0,1]);
});
test('the examiner cannot assert the same local obstruction for every shortage',()=>{
  assert.throws(()=>core([1,2],[[4],[5]],[4,5]));
  assert.throws(()=>core([1,2],[[4],[4]],[]));
  assert.throws(()=>core([1,1],[[4],[4]],[4]));
  const symmetric=core([1,2,3],[[4,5],[4,5],[4,5]],[4,5]);
  assert.equal(symmetric.forced.length,0);
  assert.notDeepEqual(symmetric.signature,[[0],[0]]);
  assert.deepEqual(core([0,1],[[],[0]],[0]).signature,[[],[0]]);
});
test('the offline reader binds every level and replayed alternative to its question',()=>{
  const data=sources();
  assert.equal(data.relations.length,32);
  let walked=0;
  for(const [i,level] of data.levels.entries()){
    const {width,height,floor,events}=JSON.parse(gunzipSync(Buffer.from(level.data,'base64')));
    assert.equal(level.actions,events.length);
    assert(floor.every(k=>k>=0&&k<width*height));
    for(const {proposal:p,observation:o} of events){
      assert.equal(p.level,i+1);
      assert.equal(p.index,++walked);
      assert(floor.includes(p.facts.player));
      assert(data.rules[p.role]);
      assert.equal(o.alternate.length,3);
      assert.equal(p.facts.options.length,4);
      for(const {d} of p.facts.options)assert(o.returns.some(r=>r.id==='etat/'+d));
    }
  }
  assert.equal(walked,7746);
});
