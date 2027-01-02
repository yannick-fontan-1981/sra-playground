// Disjoint reader. Exact duplicate requests may be shared within each
// comparison. Also execute a fixed, uncached slice in another process.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {version} from './contrast-school.mjs';
import {leased} from './sealed-room.mjs';
import {bundle as followup} from './lease-controls.mjs';
import {bundle} from './facility-controls.mjs';
import {applications,laws,cohort} from './facility-examples.mjs';
import {tests} from './facility-transfer.mjs';
import {recall} from '../../../src/gsa/knowledge/common/induce-services.mjs';
import {treatments,seals} from './aftermath-controls.mjs';
import {follow} from './aftermath-examples.mjs';

export function rebuild(memory,task){
  const x=recall(memory);
  assert.deepEqual(x.allocate,task.memory.allocate);
  assert.deepEqual(Object.keys(x).sort(),['allocate','maintain']);
  const ids=x.maintain.map(a=>task.memory.maintain.findIndex(t=>digest(t)===digest(a)));
  assert(ids.length&&ids.every(i=>i>=0)&&new Set(ids).size===ids.length);
  return {allocate:structuredClone(task.memory.allocate),maintain:ids.map(i=>structuredClone(task.memory.maintain[i]))};
}
export const extra={first:'first',forget:'initial'};
export function messages(rows,kind,data){
  const next=tests.map(t=>follow(data[t].task));
  const unique=[],index=[],ids=new Map(),uncached=[];
  const width=next[0].length;
  const first=applications().length*tests.length;
  assert.equal(rows.length,laws.length*first);
  for(const [i,r]of rows.entries()){
    const j=i%tests.length,task=data[tests[j]].task;
    const domain=kind==='initial'?task.memory:kind==='first'?r.first:r.memory;
    const memory=rebuild(domain,task);
    for(const {sample,limits}of next[j]){
      const request={sample,limits,memory};
      const key=JSON.stringify(request);
      if(!ids.has(key)){ids.set(key,unique.length);unique.push(request)}
      const id=ids.get(key);
      index.push(id);
      // No serial number, source task, calibration record, truth or
      // history is included in any question sent over the pipe.
      if(i%first<tests.length)uncached.push(id);
    }
  }
  return {index,unique,uncached,width};
}
export async function apply(a){
  const b=followup(),runs={},data=cohort();
  assert.deepEqual(a.manifest,bundle().manifest);
  assert.equal(a.bench,digest(applications()));
  assert.equal(a.revision,version());
  assert.deepEqual(a.seals,seals);
  assert.deepEqual(a.tests,tests);
  assert.deepEqual(Object.keys(a.runs),Object.keys(treatments));
  for(const k of [...Object.keys(treatments),...Object.keys(extra)]){
    const rows=a.runs[extra[k]?'both':k].result;
    const {index,unique,uncached,width}=messages(rows,extra[k],data);
    const requests=await leased(b,{mode:'reuse'},async worker=>{
      const items=[];
      for(const v of unique)items.push(await worker.send(v));
      return items;
    });
    const replicated=await leased(b,{mode:'reuse'},async worker=>{
      const items=[];
      for(const id of uncached){
        const result=await worker.send(unique[id]);
        assert.deepEqual(result.result,requests.result[id].result);
        items.push({...result,id});
      }
      return items;
    });
    runs[k]={width,requests,replicated,index:digest(index),unique:digest(unique)};
    console.log(k,index.length,unique.length,uncached.length);
  }
  return {revision:version(),manifest:b.manifest,input:digest(a),runs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [out,source]=process.argv.slice(2);
  assert(out&&source&&!existsSync(out));
  const q=await apply(read(source));
  save(out,q);
  assert.equal(digest(q),digest(read(out)));
  console.log(q.revision,digest(q));
}