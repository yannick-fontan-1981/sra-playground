// Passive measurement on the closed teaching corpus. The unit of the
// profiler is a named V8 function in a module, not a causal explanation.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence,check,matchSet,sum} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {inspect} from './panel.mjs';
const baselinePolicy='counted-factoredresidualtests';
const path=evidence+'U215c-reuse.json.gz';
const lineage=evidence+'U215c-lineage.json.gz';
const distinct=values=>[...new Set(values)].sort();
const moduleOf=key=>key.slice(0,key.indexOf('/'));
export function packView(dir,view,batch='U215c-60',group=successes,policy=baselinePolicy){
  assert(group.every(c=>successes.includes(c)));
  const folder=join(dir,batch,view,policy);
  const {manifest,rows}=read(join(folder,'panel.json.gz'));
  const {runs}=read(join(folder,'checked.json.gz'));
  matchSet(rows,group);matchSet(runs,group);
  assert.equal(manifest.view,view);
  assert.equal(manifest.policy,policy);
  const receipts=rows.map(t=>{
    check(t);
    assert.equal(t.source,manifest.source);
    const r=read(join(folder,t.code+'.json.gz'));
    assert.deepEqual(inspect(r,manifest),t);
    assert.equal(t.audit,digest(r.receipt.unified.decisions));
    const proof=runs.find(u=>u.code===t.code);
    assert.equal(proof.hash,t.hash);
    assert.equal(proof.count,t.steps.length);
    assert.equal(proof.won,t.won);
    assert.equal(proof.view,view);
    assert.equal(proof.policy,policy);
    return {proof,audit:t.audit,receipt:t.receipt,opening:t.opening,levels:t.levels,cpuUs:t.cpuUs};
  });
  return {manifest,receipts};
}
export function pack(dir){
  const views=['native','combined'].map(v=>packView(dir,v));
  const profiles=successes.map(c=>read(join(dir,'U215c-measure',c+'.json.gz')));
  return {views,profiles,lessons:digest(read(lineage))};
}
function usage(profiles,names){
  const g=Object.groupBy(profiles.flatMap(t=>distinct(names(t)).map(key=>({code:t.code,key}))),t=>t.key);
  return new Map(Object.entries(g).map(([k,v])=>[k,v.map(t=>t.code)]));
}
const scope=map=>({total:map.size,several:[...map.values()].filter(g=>g.length>1).length});
function audit(data,links){
  const keys=t=>Object.keys(t.calls);
  const files=t=>keys(t).map(moduleOf);
  const citation=t=>t.units.flatMap(u=>u.files);
  const modules=usage(data,files),functions=usage(data,keys),cited=usage(links,citation);
  const exclusive=k=>functions.get(k).length===1;
  const rows=data.map(t=>{
    const task=links.find(r=>r.code===t.code);
    const all=keys(t);
    const units=task.units.map(({index,kind,files})=>{
      const active=all.filter(k=>files.includes(moduleOf(k)));
      const other=active.filter(k=>!exclusive(k));
      // A shared cross-reference requires that the other user of the
      // function also cites the module as part of its own distilled work.
      const both=other.filter(k=>functions.get(k).some(c=>c!==t.code&&cited.get(moduleOf(k)).includes(c)));
      return {index,kind,active:active.length,shared:other.length,common:both.length};
    });
    return {code:t.code,functions:all.length,exclusive:all.filter(exclusive).length,units};
  });
  const units=rows.flatMap(t=>t.units);
  const count=k=>units.filter(u=>u[k]).length;
  return {modules:scope(modules),functions:scope(functions),cited:scope(cited),
    links:units.length,active:count('active'),shared:count('shared'),common:count('common'),rows};
}
export function validateProfiles({manifest,receipts},profiles){
  for(const t of profiles){
    const trial=receipts.find(r=>r.proof.code===t.code);
    assert.equal(t.source,manifest.source);assert.equal(t.path,trial.proof.hash);
    assert.equal(t.decisions,trial.audit);
    assert(t.calls['agent/decide']>0);
    for(const [k,n]of Object.entries(t.calls)){
      assert(moduleOf(k));assert(Number.isSafeInteger(n)&&n>0);
    }
  }
}
export function measure(block=read(path)){
  const {views,profiles,lessons}=block;
  const {manifest,receipts}=views[0],log=read(lineage);
  assert.equal(lessons,digest(log));matchSet(profiles,successes);matchSet(log.rows,successes);
  assert.deepEqual(views.map(t=>t.manifest.view),['native','combined']);
  const trials=views.map(({manifest:q,receipts:list})=>{
    matchSet(list.map(t=>t.proof),successes);
    assert.equal(q.source,manifest.source);assert.equal(q.policy,baselinePolicy);
    for(const {proof:p,levels}of list){
      assert.equal(p.view,q.view);assert.equal(p.policy,baselinePolicy);
      assert.equal(log.rows.find(t=>t.code===p.code).levels,levels);
      assert.equal(p.reached.length,p.won);
      assert.match(p.physical,/^[a-f0-9]{64}$/);
    }
    return {view:q.view,finished:list.filter(t=>t.proof.won===t.levels).length,
      won:sum(list,t=>t.proof.won),steps:sum(list,t=>t.proof.count),cpuMs:Math.round(sum(list,t=>t.cpuUs)/1000)};
  });
  validateProfiles({manifest,receipts},profiles);
  return {source:manifest.source,trials,...audit(profiles,log.rows)};
}
if(import.meta.main){
  const [dir]=process.argv.slice(2);
  const block=dir?pack(dir):read(path);
  const {rows,...report}=measure(block);
  if(dir)save(path,block);
  console.log(report);
}
