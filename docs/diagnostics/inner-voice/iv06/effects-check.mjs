import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)));
const {runs}=read('comparison');
const trace=mode=>runs.find(x=>x.mode===mode).trace;
const observed=read('exchange-observe'),full=read('exchange-full'),ic=read('exchange-IC');
const hits=x=>x.sample.filter(y=>y.glyphExchanged);
for(const x of [observed,full,ic]){
  assert.equal(x.trace,trace(x.mode));
  for(const y of hits(x)){
    assert.deepEqual(y.left,y.dst);
    assert.ok(new Set(y.dst).size>1);
    assert.deepEqual(y.external,[]);
  }
  assert.ok(x.ledger.every(r=>!r.learned));
  for(const probe of x.probes) assert.deepEqual(probe.unmodified,probe.without);
}
assert.deepEqual([observed,ic,full].map(x=>[hits(x).length,hits(x)[0].n]),[[5,97],[5,93],[11,53]]);
const [out,back]=full.sample;
assert.deepEqual([out.actualContact,out.matched,out.distance,back.actualContact,back.matched,back.distance],
  [false,false,2,false,false,2]);
assert.equal(out.after,back.before);
assert.deepEqual(out.from,back.to);
assert.deepEqual(out.to,back.from);
assert.notEqual(out.before,back.after);
assert.deepEqual(out.mentions,[54]);
assert.deepEqual(full.probes.slice(0,2).map(x=>x.n),[54,55]);
const shadow=read('shadow');
assert.equal(shadow.trace,trace('full'));
assert.deepEqual(shadow.learned,[{at:out.n,pattern:out.dst}]);
assert.equal(shadow.predictions.length,12);
for(const p of shadow.predictions){
  const row=full.sample.find(x=>x.n===p.at);
  assert.equal(row.glyphExchanged,p.confirmed);
  assert.ok(p.source===out.n&&p.at>out.n);
  assert.deepEqual(row.to,p.predicted);
  assert.deepEqual(row.to,p.actual);
}
const missed=shadow.predictions.filter(x=>!x.confirmed).map(x=>x.at);
assert.deepEqual(missed,[122,184]);
for(const n of missed){
  const e=full.sample.find(x=>x.n===n);
  assert.deepEqual(e.dst.flatMap((v,i)=>v===e.left[i]?[]:[i]),[0,2,6,8]);
  assert.ok([0,2,6,8].every(i=>e.left[i]===e.src[i]));
}
const inverse=full.sample.find(x=>x.n===185);
assert.deepEqual(inverse.dst,full.sample.find(x=>x.n===184).left);
assert.ok(!shadow.predictions.some(p=>p.at===inverse.n));
console.log('Same native traces. Observed endpoint exchanges 5 / 5 / 11. Shadow: 12 arrivals, 10 full patches, two partial matches, inverse unpredicted.');
