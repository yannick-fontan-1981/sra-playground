// Examiner only. No rule identifier is sent to the isolated reader.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {version} from './contrast-school.mjs';
import {room,leased} from './sealed-room.mjs';
import {bill} from './service-trials.mjs';
import {laws,apparatus,cohort,samples,opening,receive} from './facility-examples.mjs';

export function bundle(){
  const files=('affinity-inquiry bounded-enquiry compose-services descriptive-classes disagreement-value '+
    'effect-methods effect-properties evidence-preservation finite-allocations generation induce-services '+
    'knowledge method-outlook realize-services recover-measurements relevant-partitions service-domains '+
    'service-properties service-session service-window source-allocation support-channels witness-continuity '+
    'obligation-profiles conditional-effort duration-of-need remaining-evidence leased-observations consequence-classes interpret-services').split(' ');
  return room('facility-reader',files);
}

export const arms={live:{},direct:{pair:true},atomic:{atomic:true},
  noOwner:{noOwner:true},noMark:{noMark:true},reversed:{reverse:true},
  revised:{},rigid:{rigid:true},masked:{},conflated:{conflate:true}};

export function presentations(k){
  return samples().map(({bench,task},i)=>({
    bench:['masked','conflated'].includes(k)?{...bench,temporary:[i%2]}:bench,task}));
}
export function inherited(k,rule,runs){
  if(!['revised','rigid'].includes(k))return null;
  return runs.live.result[15-rule].model;
}
export function last(rows){
  return rows.at(-1).at(-1).result.lesson.model;
}
export async function transact(worker,job,bench,rule,settings={}){
  const actual=apparatus(bench,rule);
  let stock=Array(bench.width).fill(true);
  const events=[await worker.send({...opening(job,bench),settings})];
  while(events.at(-1).result.proposal){
    assert(events.length<=3);
    const receipt=receive(job,actual,stock,events.at(-1).result.proposal);
    stock=receipt.available;
    events.push({...await worker.send(receipt),receipt});
  }
  const {cost}=events.at(-1).result;
  bill(cost);
  assert.equal(cost.cuts,0);
  assert.equal(cost.spent.probes,events.length-1);
  return events;
}
export async function reset(worker,model,controls){
  const ok=await worker.send({reset:true,model,controls});
  assert(ok.result.received);
}
export async function acquire(){
  const b=bundle(),data=cohort(),runs={};
  for(const [k,controls]of Object.entries(arms)){
    runs[k]=await leased(b,{mode:'acquire'},async worker=>{
      const set=[];
      for(const rule of laws){
        const start=inherited(k,rule,runs);
        await reset(worker,start,controls);
        const rows=[];
        for(const {bench,task}of presentations(k))
          rows.push(await transact(worker,data[task],bench,rule));
        set.push({rows,model:last(rows)});
      }
      return set;
    });
  }
  return {revision:version(),manifest:b.manifest,data:digest(data),runs};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const out=process.argv[2];
  assert(out&&!existsSync(out));
  const q=await acquire();
  save(out,q);
  assert.equal(digest(read(out)),digest(q));
  console.log(q.revision,q.manifest.seal,Object.keys(q.runs).length,q.runs.live.result.length,digest(q));
}
