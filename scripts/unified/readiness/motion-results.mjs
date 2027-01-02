// Frozen post-run attribution on A+B. Never selects a policy.
import './closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,sum} from './admissions.mjs';
import {record} from './coverage.mjs';
import * as spec from './motion-series.mjs';
import {read,collect,align,assoc,decision,compare} from './history-accounts.mjs';
export const config={...spec,rev:'6b9cdb28e3901d38036639308c15aebfaeadb4dd'};
export const file=evidence+'U944b-mobility.json.gz';
const names=Object.keys(spec.rooms);
const prices=r=>assoc(Object.keys(r[0].spent),k=>sum(r,x=>x.spent[k]));
const pairs=['other-exchange','other-translation','translation-all','exchange-all','none-other','none-all'];
export function evaluate(batch){
  const reference=read(evidence+'U938b-stability.json.gz').report.details;
  const grid=align(batch,config),details={};
  assert.deepEqual(Object.keys(grid).sort(),Object.keys(reference).sort());
  for(const [code,g]of Object.entries(grid)){
    for(const k of ['seal','hash'])assert.equal(g.all[k],reference[code].runs.careful[k]);
    const runs=assoc(names,k=>decision(g[k]));
    const n=g.all.cost[0];
    for(const k of names){
      assert.equal(g[k].cost[0],n);
      assert.deepEqual(g[k].steps.slice(0,n),g.all.steps.slice(0,n));
      assert.deepEqual(g[k].events.slice(0,n),g.all.events.slice(0,n));
    }
    const by=assoc(pairs,key=>{
      const [a,b]=key.split('-');return compare(g[a],g[b]);
    });
    const interaction=assoc(['won','steps','full'],k=>
      +runs.all[k]-runs.exchange[k]-runs.translation[k]+Number(runs.other[k]));
    const effect=assoc(names,k=>({won:runs[k].won-runs.all.won,full:+runs[k].full-Number(runs.all.full),
      same:runs[k].hash===runs.all.hash,sameProof:runs[k].seal===runs.all.seal}));
    details[code]={runs,by,effect,interaction};
  }
  const rows=Object.values(details),totals=assoc(names,k=>{
    const r=rows.map(t=>t.runs[k]);
    return {won:sum(r,x=>x.won),full:sum(r,x=>+x.full),steps:sum(r,x=>x.steps),
      changes:sum(rows,t=>+!t.effect[k].same),proofs:sum(rows,t=>+!t.effect[k].sameProof),
      gains:sum(rows,t=>Math.max(0,t.effect[k].won)),losses:sum(rows,t=>Math.max(0,-t.effect[k].won)),
      peak:Math.max(...r.map(t=>t.peak)),price:prices(r),cpu:sum(r,t=>t.cpu)};
  });
  return {details,totals,sessions:batch.cases.length,commands:sum(batch.cases,t=>t.result.steps.length),
    interaction:assoc(['won','steps','full'],k=>sum(rows,t=>t.interaction[k]))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--write'){
    const data=collect(config);data.report=evaluate(data);record(file,data);
  }
  const b=read(file),r=evaluate(b);
  assert.deepEqual(JSON.parse(JSON.stringify(r)),b.report);
  console.log(r.sessions,r.commands,r.interaction);
  for(const [k,t]of Object.entries(r.totals))
    console.log(k,t.won,t.full,t.steps,t.changes,t.proofs,t.gains,t.losses);
  for(const [code,t]of Object.entries(r.details))if(names.some(k=>!t.effect[k].same))
    console.log(code,...names.map(k=>t.runs[k].won),t.interaction.won,t.by['none-all'].first?.level);
}
