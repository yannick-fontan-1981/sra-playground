// Retain actual forecasts before every action, distinguishing a
// prediction under the preferred assignment from one independent of
// the ambiguous wire ends. The no-model run has no such predictions.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {collect} from './factored-results.mjs';
import {save,read,evidence,digest} from './harness.mjs';

export function receipts(folder,name){
 const arm=collect(folder),r=arm.rows.find(t=>t.code===name);
 const raw=read(join(folder,name+'.json.gz')).receipt;
 const path=raw.unified.decisions.map((d,i)=>{
   const step=r.steps[i];
   const model=d.modeling?.question?.course?.network;
   const control=d.modelReceipt?.itinerary?.find(q=>q.selected)?.network;
   return {i,level:step.level,point:step.point,model,control,film:step.film,after:step.after,
     credit:r.steps[i+1]?.level!==step.level};
 });
 assert.equal(path.length,r.steps.length);
 const wins=path.filter(t=>t.credit);
 const claims=path.filter(t=>t.control?.matched!=null);
 const sum=f=>path.reduce((s,t)=>s+f(t),0);
 return {policy:arm.manifest.policy,source:r.hash,path,summary:{steps:path.length,
   proposed:sum(t=>Number(!!t.model)),compared:sum(t=>t.control?.checked??0),
   misses:sum(t=>t.control?.misses?.length??0),outcomes:claims.length,correct:claims.filter(q=>q.control.matched).length,
   successForecast:wins.filter(t=>t.control?.expected).map(t=>t.level),
   invariant:wins.filter(t=>t.control?.expected&&t.control?.invariant).map(t=>t.level),
   frames:wins.map(t=>t.control?.frames?.length??0),beginnings:wins.map(q=>path.find(t=>t.level===q.level)?.model?.goal?.state)}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [prefix,out]=process.argv.slice(2);
 const {arms}=read(evidence+'U152c-results.json.gz');
 const tests=arms.map(t=>{
   const p=t.manifest.policy;
   const f=join(prefix+'-'+p.replace(/^counted-/, '')+'-native','native',p);
   const data=receipts(f,'LOGI');
   assert.equal(data.source,t.rows.find(t=>t.code==='LOGI').hash);
   console.log(data.policy,JSON.stringify(data.summary));
   return data;
 });
 save(out??evidence+'U152c-signals.json.gz',{tests,proof:digest(tests)});
}
