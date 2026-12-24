import assert from 'node:assert/strict';
import { join } from 'node:path';
import { selected, read, save, digest, evidence, compare, sum, matchSet, check } from './harness.mjs';
import { pathFor, inspect } from './panel.mjs';
const [folder] = process.argv.slice(2);
const prior=read(evidence+'U05-runs.json.gz').rows;
const output=evidence+'U10-runs.json.gz', measures=evidence+'U10-11.json';
const cohort={
  native:['FITE','MEMO','DNOI','SYME'],
  combined:selected.transformed,
  transpose:selected.composition,
};
if(folder) {
  const rows=[];
  for(const [view,codes] of Object.entries(cohort)) {
    const {manifest,rows:expected}=read(join(folder,view,'progressing/panel.json.gz'));
    matchSet(expected,codes);
    for(const code of codes) {
      const raw=read(pathFor(folder,'progressing',view,code));
      const row=inspect(raw,manifest);
      assert.deepEqual(row,expected.find(r=>r.code===code));
      const ds=raw.receipt.unified.decisions;
      const levels=ds.flatMap((d,i)=>!i||ds[i-1].outcome==='credit'?[{
        reference:d.reference,first:d.strategy,local:d.localSource,source:d.source
      }]:[]);
      rows.push({...row,levelsObserved:levels});
    }
  }
  assert.equal(new Set(rows.map(r=>r.fingerprint)).size,1);
  save(output,{rows});
}
const {rows}=read(output);
const summary={};
for(const [view,codes] of Object.entries(cohort)){
  const a=matchSet(prior.filter(r=>r.policy==='dense'&&r.view===view&&codes.includes(r.code)),codes);
  const b=matchSet(rows.filter(r=>r.view===view).map(check),codes);
  const learned=b.flatMap(r=>r.levelsObserved.filter(x=>x.reference?.credits));
  assert(learned.every(l=>l.reference.credits>=2));
  summary[view]={...compare(a,b),correctedOrCorroborated:learned.length,
    gamesUsingHistory:b.filter(r=>r.levelsObserved.some(x=>x.reference?.credits)).map(x=>x.code),
    cpuMs:Math.round(sum(b,r=>r.cpuUs)/1000),peakKiB:Math.max(...b.map(r=>r.peakKiB)),
    paths:digest(b.map(r=>r.hash))};
}
if(folder)save(measures,summary);
else assert.deepEqual(summary,read(measures));
for(const [k,v] of Object.entries(summary))console.log(k,v.after,v.changes,v.correctedOrCorroborated);
