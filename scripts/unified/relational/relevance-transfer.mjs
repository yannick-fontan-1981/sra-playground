// Disjoint reader. Exact duplicate requests may be shared within each
// comparison. Also execute a fixed, uncached slice in another process.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {version} from './contrast-school.mjs';
import {leased} from './sealed-room.mjs';
import {bundle as followup} from './lease-controls.mjs';
import {applications,laws,cohort} from './facility-examples.mjs';
import {tests} from './facility-transfer.mjs';
import {bundle,arms} from './relevance-controls.mjs';
import {finalRequests} from './relevance-examples.mjs';
import {rebuild} from './aftermath-transfer.mjs';

export function messages(rows,data){
  const next=tests.map(t=>finalRequests(data[t].task));
  const unique=[],index=[],ids=new Map(),uncached=[];
  const width=next[0].length;
  const first=applications().length*tests.length;
  assert.equal(rows.length,laws.length*first);
  for(const [i,r]of rows.entries()){
    const j=i%tests.length,task=data[tests[j]].task;
    const memory=rebuild(r.memory,task);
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
  assert.equal(a.facilities,digest(applications()));
  assert.equal(a.revision,version());
  assert.deepEqual(a.tests,tests);
  assert.deepEqual(Object.keys(a.runs),Object.keys(arms));
  for(const k of Object.keys(arms)){
    const rows=a.runs[k].result;
    const {index,unique,uncached,width}=messages(rows,data);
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