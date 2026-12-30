// Bounded, open-control report for the admissions with late conflicts.
// These were selected because of their U576e receipts. They cannot
// establish generalization to unseen universes.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {read,digest,save} from './harness.mjs';
export function outcomes(folders){
  const base=read('docs/unified/evidence/U573f-coverage.json.gz').members;
  const first=read('docs/unified/evidence/U576e-native.json.gz').results[0].cases;
  const cases=first.filter(r=>r.conflicts.length).map(t=>t.code).sort();
  assert.equal(cases.length,3);
  const reports=[];
  for(const dir of folders){
    const {rows,summary,manifest}=read(join(dir,'panel.json.gz'));
    assert.equal(manifest.view,'native');
    const checked=read(join(dir,'checked.json.gz'));
    assert.equal(checked.executed,summary.gestures);
    assert.deepEqual(rows.map(r=>r.code).sort(),cases);
    assert.deepEqual(checked.runs.map(r=>r.code).sort(),cases);
    const traces=[];
    for(const row of rows){
      const id=row.code,original=base.find(t=>t.code===id),altered=first.find(t=>t.code===id);
      const run=checked.runs.find(t=>t.code===id);
      const {receipt:t,sha256}=read(join(dir,id+'.json.gz'));
      assert.equal(digest(t),sha256);assert.equal(t.code,id);
      assert.equal(run.hash,digest(t.steps));assert.equal(run.hash,row.hash);
      assert.equal(run.won,row.won);assert.equal(run.count,t.steps.length);
      assert.equal(t.unified.decisions.length,t.steps.length);
      const inspected=[];
      for(const [i,d] of t.unified.decisions.entries()){
        const f=d.modeling?.question?.inference,r=f?.resumption;
        if(!r)continue;
        const observed=d.modelReceipt?.inference;
        if(r.note?.review||r.changed||r.abandoned||r.candidate||r.adopted&&observed?.ok===false)
          inspected.push({at:i+1,level:t.steps[i].level,action:t.steps[i].action,receipt:r,
            measured:observed?.ok,...observed?.ok===false&&{observed,predicted:f.projection}});
      }
      const {functionalReturn:work,returnLaw:review,returnDelay:waiting}=t.unified.knowledge.factored;
      traces.push({id,run,levels:row.cost,reference:original.gestures,earlier:altered.steps,
        same:run.hash===original.hash,unchanged:run.hash===altered.hash,work,review,waiting,inspected});
    }
    reports.push({manifest,summary,validation:digest(checked),traces});
  }
  return {scope:'Known delayed contradictions, development only',reports};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [file,...folders]=process.argv.slice(2);
  const data=outcomes(folders);
  save(file,data);
  for(const {summary,traces} of data.reports)
    console.log(summary.gestures,traces.map(t=>[t.id,t.reference,t.earlier,t.run.count,t.work.denied]));
}
