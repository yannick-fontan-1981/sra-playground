import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {digest,read,save} from './harness.mjs';

const root='docs/unified/evidence/';
const metrics=['finished','won','paid','acted','plans','constructed','avoided','reviews','transitions','shared','learned'];
const quantities=(trials,k)=>trials.reduce((n,t)=>n+(k==='finished'?+t.finished:t[k]??t.counts?.[k]??0),0);

export function measures(pack){
  assert.equal(pack.replayed,pack.checks.reduce((n,t)=>n+t.summary.gestures,0));
  return Object.fromEntries(pack.checks.map(t=>{
    const metricsOf=rows=>Object.fromEntries(metrics.map(k=>[k,quantities(rows,k)]));
    const totals=metricsOf(t.results);
    assert.equal(totals.won,t.summary.won);
    assert.equal(totals.finished,t.summary.finished);
    assert.equal(totals.paid,t.summary.gestures);
    const byCode=Object.fromEntries(t.results.map(r=>[r.code,{...metricsOf([r]),hash:r.hash}]));
    return [t.mode,{totals,byCode}];
  }));
}

export function effect(first,last){
  assert.deepEqual(Object.keys(first.byCode).sort(),Object.keys(last.byCode).sort());
  const difference=(a,b)=>Object.fromEntries(metrics.map(k=>[k,b[k]-a[k]]));
  const byCode=Object.fromEntries(Object.entries(first.byCode).map(([code,a])=>{
    const b=last.byCode[code];
    return [code,{same:a.hash===b.hash,...difference(a,b)}];
  }));
  const gains=Object.values(byCode).reduce((n,t)=>n+Math.max(0,t.won),0);
  const losses=Object.values(byCode).reduce((n,t)=>n+Math.max(0,-t.won),0);
  return {totals:difference(first.totals,last.totals),gains,losses,byCode};
}

export function synthesis(before,after){
  assert.deepEqual(before.inputs,after.inputs);
  const a=measures(before),b=measures(after);
  const retained=effect(a.pursuit,b.both);
  assert(Object.values(retained.byCode).every(t=>t.same));
  const sharing=effect(b.neither,b.sharing),combined=effect(b.reuse,b.both);
  const joint=Object.fromEntries(metrics.map(k=>[k,combined.totals[k]-sharing.totals[k]]));
  const perCode=Object.entries(combined.byCode).map(([code,t])=>[code,
    Object.fromEntries(metrics.map(k=>[k,t[k]-sharing.byCode[code][k]]))]);
  return {scope:'Exposed admissions with one withheld nomination family. Reporting actions, not new game wins.',
    before:digest(before),after:digest(after),replayed:before.replayed+after.replayed,
    withdrawal:effect(a.withdrawn,a.pursuit),intact:effect(a.intact,a.full),
    examples:effect(a.withoutExamples,a.pursuit),revision:effect(a.withoutRevision,a.pursuit),
    sharing,reuse:effect(b.neither,b.reuse),combined,
    reuseAfterSharing:effect(b.sharing,b.both),verification:effect(b.withoutContinuations,b.sharing),
    joint,individualInteractions:Object.fromEntries(perCode),retained,
    crossSourcePortfolio:effect(a.intact,b.full)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const v=synthesis(read(root+'U590p-diagnostic.json.gz'),read(root+'U591m-diagnostic.json.gz'));
  const out=root+'U591m-effects.json';
  if(process.argv[2]==='--save')save(out,v);
  else assert.deepEqual(v,read(out));
  for(const id of ['withdrawal','intact','examples','revision','sharing','reuse','combined','reuseAfterSharing','verification','crossSourcePortfolio']){
    const t=v[id];console.log(id,t.gains,t.losses,Object.values(t.totals).join('/'),
      Object.entries(t.byCode).filter(([,r])=>!r.same).map(([c])=>c).join('/'));
  }
  console.log(v.replayed,'interaction',v.joint);
}
