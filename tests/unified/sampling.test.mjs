import test from 'node:test';
import assert from 'node:assert/strict';
import { inferLattice,commonExtents,receptor } from '../../src/gsa/sampling.mjs';
import { samplesByFold } from '../../scripts/unified/apertures.mjs';
import { stretch } from '../../scripts/unified/resample.mjs';
import { read,evidence } from '../../scripts/unified/harness.mjs';

test('only multiple source families can attest a customary lattice',()=>{
  const a={family:1,width:7,height:5};
  assert.deepEqual(commonExtents([a,a,{...a,family:3,height:9}]),[]);
  assert.deepEqual(commonExtents([a,a,{...a,family:7}]),[{width:7,height:5}]);
  const r=read(evidence+'U59i-apertures.json');
  assert.deepEqual(samplesByFold(r.rows),r.cohorts);
  const test=new Set(r.cohorts[0].test);
  const altered=r.rows.map(q=>test.has(q.code)?{...q,width:23}:q);
  assert.deepEqual(samplesByFold(altered)[0],r.cohorts[0]);
});

test('each public point survives unequal, fractional and time-varying sample intervals',()=>{
  for(const [w,h]of [[3,19],[11,5],[16,16],[23,7]]){
    const raw=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>(x*7+y*3)%9));
    const sensor=receptor([{height:h,width:w}]);
    assert.throws(()=>sensor.send({actionId:5}));
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const changed=stretch(raw,x+y);
      assert.deepEqual(sensor.read({frame:changed.rows}).frame,raw);
      assert.throws(()=>sensor.read({frame:raw}));
      const cmd=sensor.send({actionId:6,data:{x,y}});
      assert.deepEqual(changed.point(cmd.data),{x,y});
    }
    sensor.read({frame:raw});
    assert.deepEqual(sensor.send({actionId:4}),{actionId:4});
    const t=inferLattice(stretch(raw,1).rows,[{width:w,height:h}]);
    assert.throws(()=>t.point({x:w,y:0}));
  }
});

test('incompatible, ambiguous and exact native shapes do not discard pixels',()=>{
  const m=[{width:2,height:2},{width:4,height:4}];
  const raw=Array.from({length:8},()=>Array(8).fill(1));
  const both=inferLattice(raw,m);
  assert.equal(both.unresolved,'ambiguous');
  assert.equal(both.rows,raw);
  raw[7][7]=2;
  const neither=inferLattice(raw,m);
  assert.equal(neither.unresolved,'inconsistent');
  assert.equal(neither.rows,raw);
  const native=inferLattice(raw,[...m,{width:8,height:8}]);
  assert.equal(native.rows,raw);
  assert.equal(native.unresolved,undefined);
});
