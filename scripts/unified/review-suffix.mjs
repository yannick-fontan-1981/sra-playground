// Follow the single loss from the predeclared positive controls. Do not
// attach the diagnostic to other games or to the masked evaluation.
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {successes} from './admitted-games.mjs';
import {inspectSelection} from './role-selection.mjs';
import {read,save,matchSet,digest} from './harness.mjs';
const treatment=[
  ['full','U389d1','verifiedlocal'],
  ['prefix','U389g1','prefixlocal'],
  ['calibrated','U389i1','signalarchive']
];
export function audit(development,scratch){
  const dir=join(development,'conditions','native');
  const group=name=>{
    const p=join(dir,'counted-factored'+name);
    const {rows}=read(join(p,'panel.json.gz'));
    assert(rows.length===14&&rows.every(r=>successes.includes(r.code)));
    const check=read(join(p,'checked.json.gz'));
    matchSet(check.runs,rows.map(r=>r.code));
    for(const r of rows)assert(check.runs.some(t=>t.code===r.code&&t.hash===r.hash&&
      t.won===r.won&&t.count===r.steps.length));
    return rows;
  };
  const before=group('fixedactivation'),revised=group('adaptactivation');
  const lost=before.filter(t=>t.won>revised.find(r=>r.code===t.code).won);
  assert.equal(lost.length,1);
  const [a]=lost;
  const rec=row=>({levels:row.won,steps:row.steps.length,hash:row.hash,
    divergence:a.steps.findIndex((t,j)=>digest(t)!==digest(row.steps[j]))});
  const results={control:rec(a),revised:rec(revised.find(r=>r.code===a.code))};
  for(const [label,tag,policy]of treatment){
    const root=join(scratch,'smoke-'+tag);
    const {data,rows}=inspectSelection(root,policy,[a.code],'conditionChecks');
    const raw=read(join(root,'native','counted-factored'+policy,a.code+'.json.gz'));
    const {prefixChecks,signalChecks}=raw.receipt.unified.knowledge.factored;
    results[label]={...rec(rows[0]),...data,prefixChecks,signalChecks};
  }
  return {scope:'The single regressed development trajectory. Each run independently replayed. Different working-tree builds, fingerprints retained. No blind credit.',code:a.code,results};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,scratch,file]=process.argv.slice(2),r=audit(dir,scratch);
  save(file,r);
  for(const [k,v]of Object.entries(r.results))console.log(k,v.levels,v.steps,v.divergence);
}
