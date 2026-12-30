// The completed development cohort can be reviewed per episode. This script
// intentionally rejects any other roster and any non-native trajectory.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {admitted} from './observed-repertoire.mjs';
import {collect} from './factored-results.mjs';
import {digest,save,read} from './harness.mjs';
import {summarizeEpisodes} from './effect-acquisition.mjs';

const base=()=>read('docs/unified/evidence/U594u-native.json.gz').trials.at(-1);
const table=rows=>Object.fromEntries(['truePositive','trueNegative','majority','last','actualTrue','actualFalse','total']
  .map(k=>[k,rows.reduce((s,r)=>s+r.measurements.qualities[k],0)]));
export function validate(v){
  assert.equal(v.manifest.view,'native');
  assert.match(v.proof,/^[0-9a-f]{64}$/);
  const ref=base();
  assert.deepEqual(v.data.map(t=>t.code),ref.results.map(t=>t.code));
  const changed=[];
  for(const [i,r]of v.data.entries()){
    const a=ref.results[i];
    assert.equal(r.input,a.input);assert.equal(r.won,a.won);
    if(r.hash!==a.hash)changed.push(r.code);
    const m=r.measurements;
    assert.equal(m.status.commands,r.paid);
    assert.equal(m.status.receipts,m.status.issued+r.counters.occupied);
    assert.equal(m.status.asked,r.counters.requested);
    assert.equal(m.status.models,r.counters.fitted);
    assert.equal(m.qualities.total,r.counters.measured);
    assert.equal(m.qualities.total,m.qualities.actualTrue+m.qualities.actualFalse);
    assert.equal(m.qualities.truePositive+m.qualities.trueNegative,r.counters.accurate);
    assert.equal(m.qualities.majority,r.counters.majority);
    assert.equal(m.qualities.last,r.counters.recent);
    assert.equal(m.status.commands,m.status.consulted+m.status.untested);
    assert.equal(m.status.consulted,Object.values(m.responses).reduce((s,n)=>s+n,0));
    assert.equal(m.status.issued,r.counters.issued);
    assert.equal(m.status.receipts,r.counters.decisions);
    assert(m.status.changed<=r.counters.switched);
    assert(m.status.changed+r.counters.occupied>=r.counters.switched);
    assert.equal(r.won,Object.values(m.levels).reduce((s,t)=>s+t.passed,0));
    for(const k of Object.keys(m.qualities))
      assert.equal(m.qualities[k],m.historical[k]+m.extended[k]);
  }
  assert.deepEqual(v.changed,changed);assert.deepEqual(table(v.data),v.totals.qualities);
  for(const [k,n] of Object.entries(v.totals.status))
    assert.equal(v.data.reduce((s,t)=>s+t.measurements.status[k],0),n);
  for(const [k,n] of Object.entries(v.totals.responses))
    assert.equal(v.data.reduce((s,t)=>s+t.measurements.responses[k],0),n);
  for(const kind of ['historical','extended'])for(const k of Object.keys(v.totals.qualities))
    assert.equal(v.totals[kind][k],v.data.reduce((s,t)=>s+t.measurements[kind][k],0));
  assert.deepEqual(Object.keys(v.totals.levels),Object.keys(v.data[0].measurements.levels));
  for(const [k,group] of Object.entries(v.totals.levels))for(const field of ['seen','passed','open'])
    assert.equal(group[field],v.data.reduce((s,t)=>s+t.measurements.levels[k][field],0));
  assert.equal(v.summary.gestures,v.totals.status.commands);
  assert.equal(v.summary.games,v.data.length);
  assert.equal(v.summary.levels,v.summary.won);
  assert.equal(v.summary.won,v.data.reduce((s,t)=>s+t.won,0));
  assert.equal(v.summary.finished,v.data.length);
  return true;
}
export function grade(folder){
  const {rows:bound}=admitted(folder);
  const {manifest,rows,proof,summary}=collect(folder);
  const data=[],changed=[];
  for(const r of base().results){
    const t=rows.find(x=>x.code===r.code);
    const q=read(join(folder,r.code+'.json.gz')).receipt;
    const input=digest({seed:q.seed,memory:q.memoryDigest,opening:q.opening,limits:q.budgets});
    assert.equal(t.hash,bound.find(x=>x.code===r.code).hash);
    if(r.hash!==t.hash)changed.push(r.code);
    const keyCases=t.intents.flatMap((x,i)=>{
      const p=x.effectRequest;
      if(!p||!p.omission&&!p.proposed&&!p.opposed)return [];
      return [{id:i,question:p,response:x.effectAnswer}];
    });
    data.push({code:r.code,hash:t.hash,input,won:t.won,paid:t.steps.length,
      audit:t.audit,counters:t.learning.effectQuestions,measurements:summarizeEpisodes([t]),keyCases});
  }
  const result={manifest,proof,summary,changed,data,totals:summarizeEpisodes(rows)};
  validate(result);return result;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const v=grade(process.argv[2]);
  if(process.argv[3])save(process.argv[3],v);
  console.log(v.manifest.source,v.changed,JSON.stringify(v.totals));
}
