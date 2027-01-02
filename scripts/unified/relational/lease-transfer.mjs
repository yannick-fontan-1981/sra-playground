// Reopen the retained theory in a fresh process. No samples, assay
// schedules, resource descriptions or recorded outcomes are restored.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {leased} from './sealed-room.mjs';
import {population} from './measurement-series.mjs';
import {version} from './contrast-school.mjs';
import {future} from './reconsider-transfer.mjs';
import {arms,bundle,contexts} from './lease-controls.mjs';
import {recall} from '../../../src/gsa/knowledge/common/induce-services.mjs';

export const extra={cold:'initial',partial:'after-one'};
export function memoryAt(steps,task,at){
  const t=at==='initial'?task.memory:(at==='after-one'?steps[1]??steps[0]:steps.at(-1)).result.terms;
  const r=recall(t);
  assert.deepEqual(Object.keys(r).sort(),['allocate','maintain']);
  assert.deepEqual(r.allocate,task.memory.allocate);
  assert(r.maintain.length>0&&r.maintain.every(v=>task.memory.maintain.some(u=>digest(v)===digest(u))));
  return r;
}
export async function transfer(plans){
  const b=bundle(),data=population(),runs={};
  assert.equal(plans.revision,version());
  assert.equal(plans.cohort,digest(data));
  assert.deepEqual(plans.manifest,b.manifest);
  assert.deepEqual(plans.conditions,contexts());
  for(const k of [...Object.keys(arms),...Object.keys(extra)]){
    const steps=plans.runs[extra[k]?'active':k].result;
    assert.equal(steps.length,data.length*plans.conditions.length);
    runs[k]=await leased(b,{mode:'reuse'},async worker=>{
      const rows=[];
      for(const [i,s]of steps.entries()){
        const task=data[i%data.length];
        const memory=memoryAt(s,task,extra[k]),both=[];
        for(const backwards of [false,true]){
          const {sample,limits}=future(task,{},backwards);
          both.push(await worker.send({sample,limits,memory}));
        }
        rows.push(both);
      }
      return rows;
    });
  }
  return {revision:version(),manifest:b.manifest,input:digest(plans),runs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [out,path]=process.argv.slice(2);
  assert(out&&path&&!existsSync(out));
  const q=await transfer(read(path));
  save(out,q);
  assert.equal(digest(read(out)),digest(q));
  console.log(q.revision,q.manifest.seal,Object.keys(q.runs).length,q.runs.active.result.length,digest(q));
}