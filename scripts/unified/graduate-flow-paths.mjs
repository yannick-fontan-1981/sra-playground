// Preserve the selected live forecast, not merely the fact that a
// procedure exists. The physical pilot and the forced branches serve
// different purposes and have distinct action counts.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {collect} from './factored-results.mjs';
function measurements(folder,source){
 const arm=collect(folder);
 const rows=[];
 for(const r of arm.rows){
   const raw=read(join(folder,r.code+'.json.gz')).receipt;
   assert.equal(r.hash,source.rows.find(t=>t.code===r.code).hash);
   const decisions=raw.unified.decisions.map((d,i)=>{
     const q=d.modeling?.question?.course;
     const response=d.modelReceipt?.itinerary?.find(t=>t.selected);
     return {i,level:r.steps[i].level,forecast:q?.flow,correction:q?.correction,outcome:response?.flow};
   });
   const proposed=decisions.filter(t=>t.forecast);
   rows.push({code:r.code,source:r.hash,proposed:proposed.length,
     confirmed:proposed.filter(t=>t.outcome?.compatible).length,
     closing:proposed.filter(t=>t.outcome?.frames?.length).length,decisions});
 }
 return {policy:arm.manifest.policy,rows};
}
export function repairs(study){
 const record=read(evidence+'U153b-'+study.code+'-repairs.json.gz');
 assert.equal(study.source,record.source);
 assert.equal(study.surface,record.surface);
 assert.equal(digest(record.cases),record.proof);
 assert(!record.openingOnly);
 const effective=study.trials.filter(v=>!v.effect.complete);
 assert.equal(effective.length,record.cases.length);
 const unexpected=[];
 for(const [k,m]of record.cases.entries()){
   const t=effective[k];
   assert.equal(m.i,t.i);
   assert.equal(m.j,t.j);
   assert.equal(m.repeat,t.repeated);
   if(!m.valid||!m.won||t.repair!==m.executed||t.repair!==m.order?.length)unexpected.push(k);
 }
 const revised=record.cases.filter(t=>!t.selected);
 const summary={code:study.code,proof:record.proof,branches:record.cases.length,
   correct:record.cases.length-unexpected.length,unexpected,alternatives:revised.length,
   paid:record.cost.paid,repeated:record.cost.repeated,repairSteps:record.cases.reduce((n,v)=>n+(v.executed??0),0)};
 return summary;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [prefix,out]=process.argv.slice(2);
 const {arms}=read(evidence+'U153a-results.json.gz');
 const tests=arms.map(arm=>{
   const p=arm.manifest.policy;
   const folder=join(prefix+'-'+p.replace(/^counted-/,'')+'-native','native',p);
   const measurementsHere=measurements(folder,arm);
   console.log(p,measurementsHere.rows.map(t=>[t.code,t.proposed,t.confirmed,t.closing]));
   return measurementsHere;
 });
 const {records,proof}=read(evidence+'U153a-flow.json.gz');
 assert.equal(proof,digest(records));
 const summary=records.map(repairs);console.log(summary);
 save(out??evidence+'U153b-confirmed.json.gz',{tests,summary,proof:digest({tests,summary})});
}
