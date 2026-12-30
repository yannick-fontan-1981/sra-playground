// No imports of this examiner module from the AC runtime.
import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {read,digest} from '../unified/harness.mjs';
import {samples,fixture} from './replay.mjs';

const key=process.argv[2];
const gates=['U595g','U595h'].includes(key)?JSON.parse(gunzipSync(execFileSync('git',
  ['show','5ac6077b55fc698652ea321585808d8433c6dcc7:docs/unified/evidence/'+key+'-gates.json.gz']))):read(key);
const report=read(process.argv[3]).reports;
assert.equal(digest(gates),gates.wait?
  'cd7a2b3456757976281a4a324ba68b5f565f8738c17da2d79dc35504fb988fe1':
  '532c80f0aca8a8e577086523fbe95805361db497b0463ba95b88169f6556b7da');
const data=samples(gates.wait?'retainedWait':fixture);
assert.equal(gates.records.length,data.length);
const counts={},pairs=[];
for(const [j,{audit,gates:steps,original,stripped}] of gates.records.entries()){
  assert.deepEqual(audit,data[j].audit);
  assert.equal(original,stripped);
  const rows=report.C.runs[j].rows;
  assert.equal(steps.length,rows.length);
  for(const g of steps){
    const t=rows[g.id],next=rows[g.id+1];
    assert.equal(t.activated,!!g.authorized);
    const key=g.waiting?'waiting':g.entrance!=='open'?g.entrance:
      g.authorized?'active':g.probes.some(p=>p.reason==='candidate')?'not offered':'no candidate';
    const item=counts[key]??={steps:0,predicted:0,measured:0,narrowed:0,reused:0,changed:0};
    item.steps++;
    if(t.results.length)item.predicted++;
    if(t.results.some(r=>r.removed))item.narrowed++;
    for(const r of t.results.filter(x=>x.values)){
      item.measured++;
      if(!t.activated&&next?.historyChangedProjection&&next.query.readings.some(
        q=>q.reading===r.reading&&q.samples===1&&q.predictions)){
        item.reused++;
        item.changed+=+next.saturationChanged;
        pairs.push({j,id:t.id,removed:r.removed,next:next.id,active:next.activated,
          from:next.withoutHistory,to:next.saturation});
      }
    }
  }
}
console.table(counts);
console.table(pairs);
