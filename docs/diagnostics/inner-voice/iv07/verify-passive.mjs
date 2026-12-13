import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {induce} from './effect.mjs';
const path=n=>new URL(n+'.json',import.meta.url);
const read=n=>JSON.parse(readFileSync(path(n)));
const {trace,points,predictions,first}=read('passive');
const current=read('../iv06/exchange-full');
assert.equal(trace,current.trace);
const proof=points.find(r=>!r.matched&&induce(r));
assert.equal(proof.n,53);
const role=induce(proof);
if(process.argv[2]==='--export')writeFileSync(path('role'),JSON.stringify(role)+'\n');
assert.deepEqual(role,read('role'));
for(const key of ['position','glyph','outside'])assert.equal(induce(proof,key),null);
assert.deepEqual([first.at,first.keep.cost,first.inverse.cost,first.suspend.commands],[54,27,29,0]);
assert.deepEqual(first.selected.first,first.keep.future[0]);
assert.equal(first.authority,false);
assert.equal(predictions.length,14);
assert.ok(predictions.every(p=>p.position&&p.motif&&p.outside.length===0&&p.source<p.n));
assert.deepEqual(predictions.filter(p=>!p.raw).map(p=>p.n),[122,127,184,185]);
for(const sample of current.sample){
  const p=points.find(x=>x.n===sample.n);
  if(p)for(const k of ['from','to','src','dst','left','right'])assert.deepEqual(p[k],sample[k]);
}
for(const mode of ['observe','IC','full']){
  const record=read('../iv06/exchange-'+mode);
  assert.equal(record.trace,read('../iv06/comparison').runs.find(r=>r.mode===mode).trace);
  if(process.argv[2]==='--prefix')assert.deepEqual(JSON.parse(readFileSync(process.argv[3]+'/exchange-'+mode+'.json')),record);
}
console.log('Three traces, 14 predictions, four composite returns. Conditional costs 27 and 29.');
