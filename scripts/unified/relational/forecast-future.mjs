// The next task uses the old sealed service solver and no classification
// mechanism. Only acquired terms can be reloaded, with no new observation.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {leased} from './sealed-room.mjs';
import {pupil,send,verify} from './useful-missions.mjs';
import {samples} from './service-trials.mjs';
import {streams} from './changing-obligations.mjs';
import {isolated} from './forecast-school.mjs';
import {auditChoice,controls,policiesFrom} from './forecast-choices.mjs';
import {digest,read,save} from '../harness.mjs';
import {version} from './contrast-school.mjs';

export const futures=['later','inverse','other'];
export function link(a,b,data=streams()){
  const rules=policiesFrom(a,data);
  assert.equal(b.revision,a.revision);
  assert.deepEqual(b.manifest,a.manifest);
  assert.equal(b.predecessor,digest(a));
  assert.equal(b.items.length,data.length);
  const requests=new Map(),links=[];
  for(const [i,t]of data.entries()){
    const row=b.items[i];
    assert.equal(row.i,i);
    assert.deepEqual(Object.keys(row.arms).sort(),Object.keys(controls).sort());
    for(const arm of Object.keys(controls)){
      const obs=row.arms[arm].result;
      const memory=auditChoice(t,arm,obs,rules);
      for(const name of futures){
        const task=t[name],[sample]=samples([task]);
        const publicKey=digest([memory,sample]);
        assert.notEqual(digest(sample),digest(t.pre.sample));
        assert(!t.source.some(v=>digest(sample)===digest(v.sample)));
        if(!requests.has(publicKey))requests.set(publicKey,{memory,sample,publicKey});
        links.push({i,arm,name,publicKey,task,memory});
      }
    }
  }
  return {requests:[...requests.values()],links};
}
export function receipts(c,work){
  const {requests,links}=work;
  assert.equal(requests.length,c.results.length);
  const at=new Map();
  for(const [i,t]of requests.entries()){
    const k=t.publicKey,r=c.results[i];
    assert.equal(k,r.publicKey);
    assert(!at.has(k)&&r.result.length===1);
    assert.deepEqual(r.result[0].result.memory,t.memory);
    assert.equal(r.result[0].result.cost.spent.probes,0);
    at.set(k,r.result);
  }
  return links.map(({task,memory,publicKey,...rest})=>{
    const output=at.get(publicKey);
    const q=verify(task,memory,output,isolated);
    return {...rest,publicKey,proof:q.proof,actual:q.actual,spent:output[0].result.cost};
  });
}
async function replay(a,b){
  assert.equal(version(),a.revision);
  const work=link(a,b),bundle=pupil(),results=[];
  // Identical public inputs, including memory, are evaluated once.
  // The examiner pairs *all* hypotheses against that same response.
  for(const {sample,memory,publicKey}of work.requests){
    const u=await leased(bundle,{control:isolated},reader=>send(reader,sample,memory,null,isolated));
    results.push({publicKey,...u});
  }
  const x={revision:version(),predecessor:digest(b),manifest:bundle.manifest,results};
  const checks=receipts(x,work);
  console.log(work.requests.length,checks.length);
  return x;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [output,source,actions]=process.argv.slice(2);
  assert(output&&source&&actions&&!existsSync(output));
  const data=await replay(read(source),read(actions));
  save(output,data);
  assert.equal(digest(read(output)),digest(data));
  console.log(data.revision,data.manifest.seal,digest(data));
}
