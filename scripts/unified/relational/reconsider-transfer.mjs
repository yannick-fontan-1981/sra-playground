// Examiner only. A changed supply and recipient structure tests the
// retained relation in a new process. No proposition or receipt crosses.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {version} from './contrast-school.mjs';
import {leased} from './sealed-room.mjs';
import {population} from './measurement-series.mjs';
import {families} from './measurement-school.mjs';
import {arms,bundle,scenario} from './reconsider-controls.mjs';
import {expected} from './service-workshop.mjs';
import {rules} from './prior-receipts.mjs';
import {recall} from '../../../src/gsa/knowledge/common/induce-services.mjs';

export function retention(task,row,at='last'){
  const last=at==='cold'?undefined:at==='first'?row.changed:row.review??row.changed;
  const v=recall(last?.result.terms??task.memory);
  assert.deepEqual(v.allocate,task.memory.allocate);
  assert(v.maintain.length>0&&v.maintain.every(t=>task.memory.maintain.some(u=>digest(u)===digest(t))));
  return v;
}

export function future(task,arm,backward){
  const {rule}=scenario(arm,task);
  const n=11,start=[4,7],end=[1,9];
  const frames=[start,start,end,end,end,end,end].map(list=>Array.from({length:n},(_,i)=>Number(list.includes(i))));
  const authority=[backward?[end[1],start[0]]:[start[0],end[1]]];
  const sample={offers:[[1],[0],[0]],need:[2,1],pairs:[[0,2,0],[1,2,0],[0,1,0]],budget:3,
    hold:{people:n,original:start[0],frames,authority,affected:[2]}};
  const origins=[1,2,0],limits={people:4,links:true};
  const truth=expected(sample,origins,rules('allocate')[task.current.a],rule);
  return {sample,limits,truth};
}

export async function transfer(plans){
  const b=bundle(),data=population();
  assert.equal(plans.revision,version());
  assert.deepEqual(plans.manifest,b.manifest);
  const runs={};
  for(const [key,arm]of Object.entries({...arms,cold:arms.projected,first:arms.projected})){
    const items=(plans.runs[key]??plans.runs.projected).result;
    assert.equal(items.length,families.length*data.length);
    runs[key]=await leased(b,{mode:'reuse'},async worker=>{
      const episodes=[];
      for(const [i,r]of items.entries()){
        const task=data[i%data.length];
        const memory=retention(task,r,key),both=[];
        for(const backward of [false,true]){
          const {sample,limits}=future(task,arm,backward);
          both.push(await worker.send({memory,sample,limits}));
        }
        episodes.push(both);
      }
      return episodes;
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
  console.log(q.revision,q.manifest.seal,q.runs.projected.result.length,digest(q));
}
