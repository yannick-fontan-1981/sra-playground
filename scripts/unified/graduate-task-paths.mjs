import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {evidence,read,save,digest} from './harness.mjs';
import {collect} from './factored-results.mjs';

export function study(prefix,reference){
 const {arms}=read(reference);
 const records=arms.map(arm=>{
   const p=arm.manifest.policy;
   const folder=join(prefix+'-'+p.replace(/^counted-/,'')+'-native','native',p);
   const [{hash,code,steps}]=collect(folder).rows;
   assert.equal(hash,arm.rows[0].hash);
   const {receipt}=read(join(folder,code+'.json.gz'));
   const proposals=receipt.unified.decisions.map((v,i)=>{
     const q=v.modeling?.question?.course;
     const response=v.modelReceipt?.itinerary?.find(t=>t.selected);
     return {i,level:steps[i].level,action:steps[i].action,restoration:v.restoration,
       from:q?.start,to:q?.to,choices:q?.choices,binding:q?.binding,plan:q?.joint,
       competition:q?.competition,effect:q?.effect,outcome:response?.joint};
   });
   const count=f=>proposals.filter(f).length;
   const stats={n:proposals.length,proposed:count(x=>x.competition),
     fit:count(x=>x.outcome?.compatible),refuted:count(x=>x.outcome?.compatible===false),
     verified:count(x=>x.outcome?.allowance===true),closing:count(x=>x.outcome?.frames?.length),
     learnedFromMiss:count(x=>x.outcome?.excluded?.length||x.outcome?.bound!=null&&x.outcome?.compatible===false),
     paidRestarts:count(x=>x.action==='reset'),paidUndo:count(x=>x.action==='undo')};
   console.log(p,Object.values(stats).join(' '));
   return {policy:p,hash,code,stats,proposals};
 });
 return {records,proof:digest(records)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [prefix,version]=process.argv.slice(2);
  const trace=study(prefix,evidence+version+'-results.json.gz');
  save(evidence+version+'-progress.json.gz',trace);
}
