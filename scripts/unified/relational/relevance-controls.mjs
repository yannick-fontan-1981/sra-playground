// Examiner only. No dependency from the new reader to these arrangements.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {version} from './contrast-school.mjs';
import {leased,room} from './sealed-room.mjs';
import {bundle as historical} from './facility-controls.mjs';
import {applications,apparatus,laws,cohort,opening,receive} from './facility-examples.mjs';
import {tests,source,compact} from './facility-transfer.mjs';
import {load} from './aftermath-controls.mjs';
import {bill} from './service-trials.mjs';
import {restore} from '../../../src/gsa/knowledge/common/future-relevance.mjs';

export function bundle(){
  const stems=historical().manifest.listing.flatMap(([name])=>name.startsWith('src/')?
    [name.split('/').at(-1).slice(0,-4)]:[]);
  return room('relevance-reader',[...stems,'future-relevance']);
}

// Four pairs, each encountered one request at a time. The first two
// presentations have the same multiset of questions, in another order.
export const courses={
  steady:[[0,2],[1,3],[4,6],[5,7]],alternating:[[0,3],[1,2],[4,7],[5,6]],
  first:[[0,2],[1,2],[4,6],[5,6]],second:[[0,3],[1,3],[4,7],[5,7]]
};
export const sources={
  stable:['steady'],change:['alternating'],first:['first'],second:['second'],
  exact:['steady',{full:true}],pooled:['steady',{marginal:true}],
  reopening:['alternating',{},'stable'],release:['steady',{},'change']
};
export const arms={
  cold:[null],stop:[null,{immediate:true}],stable:['stable'],change:['change'],
  first:['first'],second:['second'],exact:['exact',{full:true}],pooled:['pooled'],
  passive:['stable',{passive:true}],direct:['first',{scan:true}],
  reopening:['reopening'],release:['release'],cumulative:['release',{cumulative:true}]
};

export function requests(data){
  const prepared=data.slice(0,8).map(({task})=>({
    memory:task.memory,sample:task.current.sample,limits:{people:6,links:true}
  }));
  const next=tests.map(i=>opening(data[i],{}));
  assert.equal(new Set(prepared.map(digest)).size,prepared.length);
  for(const q of prepared)for(const p of next){
    assert.notEqual(digest(q.sample),digest(p.sample));
    assert.notEqual(digest(q.memory),digest(p.memory));
  }
  return prepared;
}

export async function acquire(){
  const b=bundle(),data=cohort(),prior=requests(data),studies={};
  for(const [k,[key,settings={},inherited]]of Object.entries(sources)){
    const before=inherited?restore(studies[inherited].result.memory):[];
    studies[k]=await leased(b,{mode:'study'},async worker=>{
      const logs=[];
      const fresh=await worker.send({reset:true,prior:before,settings});
      assert(fresh.result.ready);
      for(const pair of courses[key]){
        for(const i of pair){
          const row=await worker.send(prior[i]);
          bill(row.result.cost);
          assert(!row.result.unread);
          logs.push(row);
        }
        const end=await worker.send({endOfPair:true});
        assert(end.result.ready);
      }
      const {result}=await worker.send({conclude:true});
      const memory=restore(result.memory);
      assert.deepEqual(memory,result.memory);
      return {logs,memory};
    });
  }
  return {revision:version(),manifest:b.manifest,origins:digest(prior),studies};
}

export async function runEpisode(reader,job,bench,law){
  const facility=apparatus(bench,law);
  let stock=Array(bench.width).fill(true);
  const events=[await reader.send(opening(job,bench))];
  while(events.at(-1).result.proposal){
    assert(events.length<=3);
    const step=receive(job,facility,stock,events.at(-1).result.proposal);
    stock=step.available;
    events.push(await reader.send(step));
  }
  return summarize(job,events.map(t=>t.result));
}

export function summarize(job,events){
  const last=events.at(-1);
  bill(last.cost);
  assert.equal(last.cost.cuts,0);
  assert.equal(last.cost.spent.probes,events.length-1+Number(!!last.reflection?.suppressed));
  const result=compact(job,events.map(result=>({result})));
  const checks=events.flatMap((v,i)=>v.reflection?[{after:i,
    considered:v.reflection.evidence.length,known:v.reflection.evidence.filter(t=>t.known).length,
    release:v.reflection.release,stop:!!v.reflection.suppressed}]:[]);
  return {result,checks,memory:last.terms,queries:events.slice(0,-1).map(e=>digest(e.proposal))};
}

export async function apply(table,which){
  const b=bundle(),data=cohort(),set=applications(),{trained}=load(),runs={};
  assert.deepEqual(table.manifest,b.manifest);
  assert.equal(table.revision,version());
  assert.equal(table.origins,digest(requests(data)));
  for(const k of which??Object.keys(arms)){
    const [origin,settings={}]=arms[k];
    const terms=origin?restore(table.studies[origin].result.memory):[];
    runs[k]=await leased(b,{mode:'apply'},async worker=>{
      const rows=[];
      for(const law of laws){
        const {model}=source(trained.runs,'live',law);
        const ready=await worker.send({reset:true,model,terms,settings});
        assert(ready.result.received);
        for(const {bench}of set)for(const i of tests)rows.push(await runEpisode(worker,data[i],bench,law));
      }
      return rows;
    });
    const rows=runs[k].result;
    console.log(k,rows.length,rows.reduce((s,t)=>s+t.queries.length,0),Math.round(runs[k].performance.ms));
  }
  return {revision:version(),manifest:b.manifest,input:digest(table),tests,
    facilities:digest(set),calibration:digest(trained),runs};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [out,input,keys]=process.argv.slice(2);
  assert(out&&!existsSync(out));
  const data=input?await apply(read(input),keys?.split(',')):await acquire();
  save(out,data);
  assert.equal(digest(data),digest(read(out)));
  console.log(data.revision,digest(data));
}
