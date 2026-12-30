// Robustness is evaluated on the single exposed development example.
// A transformed instance cannot enter the list of new blind completions.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {projections} from '../hid/strategy-views.mjs';
import {contrast} from './open-prerequisites.mjs';
import {inspect} from './panel.mjs';
import {read,evidence,save} from './harness.mjs';

export function viewSample(dir,reference,view){
  const {code}=read(evidence+'U423d-comparison.json');
  const {policy}=reference;
  const folder=join(dir,view,policy);
  const {manifest,rows}=read(join(folder,'panel.json.gz'));
  assert.equal(rows.length,1);assert.equal(rows[0].code,code);
  assert.equal(manifest.view,view);assert.equal(manifest.policy,policy);
  const raw=read(join(folder,code+'.json.gz'));
  const row=inspect(raw,manifest);
  assert.deepEqual(row,rows[0]);
  const checked=read(join(folder,'checked.json.gz'));
  const r=contrast(row,raw.receipt,checked);
  assert.equal(reference.source,r.source);
  assert.equal(reference.fingerprint,r.fingerprint);
  return {view,steps:r.steps,won:r.won,hash:r.hash,opening:r.opening,
    physical:r.physical,samePath:reference.physical===r.physical,
    levels:r.levels.map(t=>t.gestures),cpuUs:r.cpuUs,ms:r.ms,
    forecast:r.levels.at(-1).placements?.at(-1),control:r.instruments,
    alignment:r.alignment,placement:r.placement};
}
export function summarize(dir,study){
  const {code,records:{all}}=read(study);
  assert(all.won===all.levels.length);
  const runs=projections.map(v=>viewSample(dir,all,v));
  return {scope:'Physical replay in the historical transformed views of the deliberately opened diagnostic. The views share the same underlying task. Zero eligible blind wins.',
    code,source:all.source,policy:all.policy,fingerprint:all.fingerprint,views:runs.length,
    solved:runs.filter(t=>t.won===all.levels.length).length,
    levels:runs.reduce((s,t)=>s+t.won,0),gestures:runs.reduce((s,t)=>s+t.steps,0),
    physicalPaths:new Set(runs.map(t=>t.physical)).size,
    correctFinalSuffix:runs.filter(t=>t.forecast?.complete&&t.placement?.credited).length,runs};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,study,out]=process.argv.slice(2);
  const data=summarize(dir,study);
  save(out,data);
  const {runs,...summary}=data;
  console.log(summary);
}
