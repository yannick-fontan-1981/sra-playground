// Examiner only. The first question is frozen. Neither the new
// demand nor any feedback is passed to the pupil before commitment.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {respond,version} from './contrast-school.mjs';
import {room,leased} from './sealed-room.mjs';
import {population,policies} from './measurement-series.mjs';
import {families,bundle as initial} from './measurement-school.mjs';
import {trained} from './reading-controls.mjs';
import {issue,feedback} from './measurement-plans.mjs';
import {rules} from './prior-receipts.mjs';
import {expected} from './service-workshop.mjs';

const set=(settings={},width=5,people=6,links=true)=>({settings,width,people,links});
const changed={change:true},notified={...changed,notice:true};
export const arms={
  projected:set(),retained:set({chosen:true}),none:set({empty:true}),rigid:set({rigid:true}),
  withdrew:set({disconnect:true}),forgot:set({forget:true}),checked:set({confirm:true}),
  direct:set({direct:true}),fresh:set({fresh:true}),simple:set({fresh:true,direct:true}),
  early:set({early:true}),interrupt:set({early:true,fresh:true}),
  same:set({},5,4),noLink:set({},5,6,false),missing:set({},5,3),
  noLinkFresh:set({fresh:true},5,6,false),missingFresh:set({fresh:true},5,3),
  unchanged:{...set(),repeat:true},announced:{...set(),...notified},
  reopened:{...set({early:true,rebuild:true}),...notified},
  concealed:{...set(),...changed},permuted:set({order:true}),
  ...Object.fromEntries([2,3,4,6,7].flatMap(n=>[
    ['projection'+n,set({},n)],['rebuild'+n,set({fresh:true},n)],
    ['short'+n,set({early:true},n)],['other'+n,set({fresh:true,early:true},n)]
  ]))
};
export function bundle(){
  const deps=initial().manifest.listing.filter(([s])=>s.startsWith('src/')).map(
    ([s])=>s.split('/').at(-1).slice(0,-4));
  return room('reconsider-reader',deps.concat('witness-continuity','unselected-forecasts','resume-inquiry'));
}
export function open(arm,models,j,task){
  return {...issue('informed',models,j,task),scope:0,settings:arm.settings};
}
export function scenario(arm,task){
  const {a,b}=task.current,law=rules('maintain')[b];
  const rival=rules('maintain').find(v=>v.interval===law.interval&&v.identity===law.identity&&
    v.strength===law.strength&&v.handover===({open:'overlap',overlap:'delegated',delegated:'open'})[law.handover]);
  assert(rival);
  const rule=arm.change?rival:law;
  const {sample,origins}=arm.repeat?task.next:task.opposite;
  const truth=expected(sample,origins,rules('allocate')[a],rule);
  const limits={people:arm.people,links:arm.links};
  return {rule,truth,update:{sample,limits,width:arm.width,scope:Number(!!arm.notice)}};
}
export function observe(situation,name,proposal){
  const {rule,update:{width,limits}}=situation;
  assert.equal(proposal.length,width);
  const values=proposal.map(t=>Number(respond(t,rule,limits)==='yes'));
  return Number(policies[name](values));
}
export async function run(){
  const {models,seal}=trained(),b=bundle(),data=population(),runs={};
  for(const [key,arm]of Object.entries(arms)){
    runs[key]=await leased(b,{mode:'plan'},async worker=>{
      const episodes=[];
      for(const [j,name]of families.entries())for(const task of data){
        const record=await worker.send(open(arm,models,j,task));
        if(!record.result.proposal){episodes.push({record});continue}
        const bit=feedback('informed',name,task,record.result.proposal);
        const second=scenario(arm,task);
        const changed=await worker.send({bit,update:second.update});
        if(!changed.result.proposal){episodes.push({record,bit,changed});continue}
        const reply=observe(second,name,changed.result.proposal);
        const review=await worker.send({bit:reply});
        episodes.push({record,bit,changed,reply,review});
      }
      return episodes;
    });
  }
  return {revision:version(),manifest:b.manifest,input:seal,runs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [out]=process.argv.slice(2);
  assert(out&&!existsSync(out));
  const q=await run();
  save(out,q);
  assert.equal(digest(read(out)),digest(q));
  console.log(q.revision,q.manifest.seal,Object.keys(q.runs).length,q.runs.projected.result.length,digest(q));
}
