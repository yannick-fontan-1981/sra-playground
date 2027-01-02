import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {version,respond} from './contrast-school.mjs';
import {rules} from './prior-receipts.mjs';
import {environment as limits} from './useful-missions.mjs';
import {leased} from './sealed-room.mjs';
import {policies,population} from './measurement-series.mjs';
import {auditModels,bundle,families} from './measurement-school.mjs';

export const width=5;
export const settings={
  informed:{},backward:{reverse:true},fixed:{withhold:true},opposite:{fixedPositive:true},
  unlinked:{remove:true},forgotten:{forget:true},flat:{direct:true},
  short:{},cold:{},unaware:{raw:true},contradicted:{},retrained:{},
  drift:{},reversed:{}
};
export function recipe(arm,models,j){
  const model=arm==='cold'||arm==='unaware'?null:models[
    arm==='contradicted'?'opposed':arm==='short'?'short':arm==='retrained'?'reordered':'standard'][j];
  return {model,settings:settings[arm]};
}
export function feedback(arm,name,task,proposal){
  assert.equal(proposal.length,width);
  const law=rules('maintain')[task.current.b];
  const values=proposal.map(t=>Number(respond(t,law,limits)==='yes'));
  const f=policies[name];
  const bit=Number(f(arm==='drift'?[...values].reverse():values));
  return arm==='reversed'?1-bit:bit;
}
export function issue(arm,models,j,task){
  return {...recipe(arm,models,j),memory:task.memory,sample:task.current.sample,limits,width};
}

export async function experiments(training){
  assert.equal(training.revision,version());
  const models=auditModels(training),data=population(),b=bundle(),runs={};
  for(const arm of Object.keys(settings)){
    runs[arm]=await leased(b,{mode:'plan'},async worker=>{
      const episodes=[];
      for(const [j,name]of families.entries())for(const task of data){
        const record=await worker.send(issue(arm,models,j,task));
        const {proposal}=record.result;
        if(!proposal){episodes.push({record});continue}
        const bit=feedback(arm,name,task,proposal);
        const review=await worker.send({bit});
        episodes.push({record,bit,review});
      }
      return episodes;
    });
  }
  return {revision:version(),manifest:b.manifest,input:digest(training),runs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [out,path]=process.argv.slice(2);
  assert(out&&path&&!existsSync(out));
  const q=await experiments(read(path));
  save(out,q);
  assert.equal(digest(read(out)),digest(q));
  console.log(q.revision,q.manifest.seal,q.runs.informed.result.length,digest(q));
}
