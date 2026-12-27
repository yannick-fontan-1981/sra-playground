// Review an additional cohort using the same public intervention bench.
// The first cohort and its proof are immutable. No game IDs are needed.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {evidence,read,save,digest,matchSet} from './harness.mjs';
import {loadRegister,verifiedSources} from './graduate-register.mjs';
import {archive,reviewCase} from './graduate-archive.mjs';
import {audit,file} from './graduate-bench.mjs';
import {replay} from './distill-records.mjs';

export const bundle=tag=>evidence+tag+'-graduates.json.gz';
export function unpack({cases,proof},rows){
 assert.equal(digest(cases),proof);
 const list=matchSet(cases,rows.map(r=>r.code));
 return list.map(t=>{
   const r=rows.find(x=>x.code===t.code);
   return {...t,source:r,summary:reviewCase(r,t.trace,t.audit)};
 });
}
function groups(entries=loadRegister()){
 const rows=verifiedSources(entries);
 const baseline=read(archive);
 const initial=new Set(baseline.cases.map(t=>t.code));
 const historical=unpack(baseline,rows.filter(r=>initial.has(r.code)));
 const extra=entries.filter(e=>!initial.has(e.code));
 const batches=Object.entries(Object.groupBy(extra,t=>t.tag))
   .map(([tag,group])=>({tag,records:group.map(e=>rows.find(r=>r.code===e.code))}));
 return {historical,batches};
}
export function allCases(entries){
 const {historical,batches}=groups(entries);
 return historical.concat(batches.flatMap(t=>unpack(read(bundle(t.tag)),t.records)));
}
export async function extend(trials,traces){
 const {historical,batches}=groups();
 const list=historical.slice();
 for(const {tag,records}of batches){
   const out=bundle(tag);
   if(!existsSync(out)){
     assert(trials&&traces,'Supply the trials and trace cache directories for outstanding cases');
     const cases=[];
     for(const r of records){
       const trace=await replay(r,traces);
       const path=file(trials,r.code);
       const trial=existsSync(path)?read(path):await audit(r,trace);
       const summary=reviewCase(r,trace,trial);
       save(path,trial);
       cases.push({code:r.code,trace,audit:trial});
       console.log(r.code,summary.steps,summary.forks,summary.paid);
     }
     save(out,{cases,proof:digest(cases)});
   }
   list.push(...unpack(read(out),records));
 }
 return list;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const list=await extend(...process.argv.slice(2));
 const totals={};
 for(const {summary}of list)for(const [k,v]of Object.entries(summary))if(k!=='code')totals[k]=(totals[k]??0)+v;
 console.log(list.length,totals);
}
