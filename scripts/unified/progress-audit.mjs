// Reporting only. Compare complete, independently replayed panels by world.
// A comparison with a previous architecture is descriptive. Only the last
// paired withdrawal has the same build and can isolate the tested change.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {check,digest,evidence,matchSet,read,reference,save,selected,sum} from './harness.mjs';
import {collect} from './factored-results.mjs';

const milestones=['AN753','U59x','U134t','U182p','control'];
function measure(rows,k='won'){
  const games=rows.length,finished=rows.filter(t=>t[k]===t.levels).length;
  const none=rows.filter(t=>t[k]===0).length;
  return {games,finished,partial:games-finished-none,none,won:sum(rows,t=>t[k]),levels:sum(rows,t=>t.levels)};
}
function comparison(rows,k){
  const diff=rows.filter(t=>t.won!==t[k]);
  const plus=diff.filter(t=>t.won>t[k]),minus=diff.filter(t=>t.won<t[k]);
  const completed=plus.filter(t=>t.won===t.levels).map(t=>t.code);
  const lost=minus.filter(t=>t[k]===t.levels).map(t=>t.code);
  return {...measure(rows,k),better:plus.length,worse:minus.length,
    gainedLevels:sum(plus,t=>t.won-t[k]),lostLevels:sum(minus,t=>t[k]-t.won),completed,lost};
}
export function audit(arm,control){
  const fixed=read(evidence+'U182p-inventory.json');
  const index=rows=>new Map(matchSet(rows,selected.all).map(t=>[t.code,t]));
  const base=index(fixed.rows),out=index(arm.rows),prior=index(control.rows);
  for(const key of ['fingerprint','source','node','view'])
    assert.equal(arm.manifest[key],control.manifest[key]);
  assert.notEqual(arm.manifest.policy,control.manifest.policy);
  assert.equal(arm.manifest.view,'native');
  const rows=selected.all.map(code=>{
    const t=check(out.get(code)),r=check(prior.get(code)),v=base.get(code),a=reference.get(code);
    assert.equal(t.levels,v.levels);
    assert(t.physical&&r.physical);
    for(const key of ['opening','view','seed','levels'])assert.equal(t[key],r[key]);
    const {teacher,levels,historical,reference:old,current}=v;
    const count=action=>t.steps.filter(e=>e.action===action).length;
    const {yes,no,unknown,operations}=t.learning;
    return {code,teacher,levels,AN753:a.won,U59x:historical,U134t:old,U182p:current,control:r.won,
      won:t.won,gestures:t.steps.length,undo:count('undo'),reset:count('reset'),
      controlGestures:r.steps.length,samePath:r.hash===t.hash,sameReplay:r.physical===t.physical,
      yes,no,unknown,operations:Object.keys(operations).length,cpuUs:t.cpuUs,
      hash:t.hash,physical:t.physical};
  });
  const strata={all:rows,teachers:rows.filter(t=>t.teacher),other:rows.filter(t=>!t.teacher)};
  assert.equal(strata.teachers.length,50);
  const subsets=Object.fromEntries(Object.entries(strata).map(([key,b])=>{
    const totals=Object.fromEntries(['gestures','reset','undo','yes','no','unknown','cpuUs'].map(k=>[k,sum(b,t=>t[k])]));
    const differences=Object.fromEntries(milestones.map(k=>[k,comparison(b,k)]));
    return [key,{...measure(b),...totals,differences}];
  }));
  const {all}=subsets;
  for(const k of ['finished','won','gestures','levels','cpuUs','reset','undo'])assert.equal(all[k],arm.summary[k]);
  for(const k of ['yes','no','unknown'])assert.equal(all[k],arm.summary.counters[k]);
  assert.equal(all.differences.control.won,control.summary.won);
  return {manifest:arm.manifest,control:control.manifest.policy,
    operations:arm.summary.operations,
    changed:rows.filter(t=>!t.sameReplay||!t.samePath).map(t=>t.code),subsets,rows};
}
export function csv({rows}){
  const keys=Object.keys(rows[0]);
  const line=fields=>fields.map(x=>{
    assert(!/[",\n\r]/.test(String(x)));
    return x;
  }).join(',');
  return [line(keys),...rows.map(r=>line(keys.map(k=>r[k])))].join('\n')+'\n';
}
function load(src){
  if(!src.endsWith('.json.gz'))return collect(src);
  const a=read(src).arms.at(-1);
  assert(a.proof.length);
  return a;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [op,tag,pilot,control]=process.argv.slice(2);
  assert(['--write','--check'].includes(op)&&/^U\d+[a-z]+$/.test(tag));
  const report=audit(load(pilot),load(control)),table=csv(report);
  const target=evidence+tag+'-milestones';
  if(op==='--write'){
    save(target+'.json',report);
    writeFileSync(target+'.csv',table);
  }else{
    assert.equal(digest(report),digest(read(target+'.json')));
    assert.equal(table,readFileSync(target+'.csv','utf8').replaceAll('\r\n','\n'));
  }
  console.log(report.manifest,report.changed);
  for(const [group,{finished,won,gestures,partial,none}]of Object.entries(report.subsets))
    console.log(group,finished,won,gestures,partial,none);
}
