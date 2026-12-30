// Compare first predictions against actual player choices, including
// any calibration and recovery between observing and issuing a command.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {digest,read,save} from './harness.mjs';
export function nativeOccasions(root){
  const before=read('docs/unified/evidence/U573f-coverage.json.gz');
  const original=read('docs/unified/evidence/U582b-online.json.gz');
  const allowed=read('docs/unified/distillation/active-hid.json').rows.filter(t=>t.cohort==='initial').map(t=>t.code);
  const {manifest,summary,rows}=read(join(root,'panel.json.gz'));
  const proof=read(join(root,'checked.json.gz'));
  assert.equal(allowed.length,60);assert.equal(manifest.view,'native');
  assert.equal(proof.executed,summary.gestures);assert.equal(rows.length,proof.runs.length);
  assert.equal(new Set(rows.map(t=>t.code)).size,rows.length);
  const samples=[],totals={};
  for(const {code,hash,steps} of rows){
    assert(allowed.includes(code));assert.equal(digest(steps),hash);
    const source=before.members.find(t=>t.code===code);
    const checked=proof.runs.find(t=>t.code===code);
    assert.equal(checked.hash,hash);
    const actual=read(join(root,code+'.json.gz')).receipt;
    assert.equal(digest(actual.steps),hash);
    const counts=actual.unified.knowledge.factored.occasionStudy;
    const forecast=original.hits.filter(t=>t.code===code);
    const alerts=forecast.length;
    for(const [k,v] of Object.entries(counts))totals[k]=(totals[k]??0)+v;
    samples.push({code,hash,baseline:source.hash,same:hash===source.hash,won:checked.won,gain:checked.won-source.won,
      physical:checked.physical,steps:steps.length,alerts,counts});
  }
  return {scope:'verified native tests on initial admissions only',manifest,summary,totals,samples,proof:digest(proof)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [input,output]=process.argv.slice(2),data=nativeOccasions(input);
  save(output,data);
  console.log(data.samples.filter(t=>t.same).length,data.totals);
}
