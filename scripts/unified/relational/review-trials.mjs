import assert from 'node:assert/strict';
import {room,leased} from './sealed-room.mjs';
import {expose,admission} from './review-domain.mjs';

export const suite=()=>room('review-seat',['bounded-enquiry','evidence-footprint',
  'prepared-contrast','carry-footprint','finite-allocations',
  'allocation-certificate','certificate-review']);

export function designs(m){
  const prim={cautious:true};
  return {
    inherited:[m.A,prim],other:[m.B,prim],cold:[m.cold,prim],
    withdrawn:[m.A,{...prim,withoutReuse:true}],
    majority:[m.A,{}],late:[m.A,{withheld:true}],
    count:[m.cold,{plain:'count'}],stay:[m.cold,{plain:'always'}],
    repeat:[m.cold,{plain:'full'}],
    exact:[m.cold,{plain:'full',local:true}],
    direct:[m.cold,{plain:'full',local:true,relax:true}],
    noStudy:[m.A,{...prim,inspections:0}],first:[m.A,{...prim,first:true}],
    inverted:[m.A,{...prim,wrongSign:true}],scopeFree:[m.A,{...prim,unsafe:true}],
    reserve:[m.A,{...prim,reserve:true}],
    restart:[structuredClone(m.A),prim],flipped:[m.A,prim,true]
  };
}
export const ordered=(e,flip)=>flip?{...e,changes:[...e.changes].reverse()}:e;
export async function one(ask,task){
  const {changes,next}=task;
  const call=async message=>(await ask.send(message)).result;
  const initial=await call({begin:changes.map(t=>t.old)});
  const receipts=expose(task,initial.warrants);
  let pending=await call({packets:receipts});
  const work=[];
  while(pending.type==='inspect'){
    assert(work.length<2);
    // No observation before an irrevocable nomination.
    const {result,review,next:p}=await call({inspect:changes[pending.which].now});
    work.push({pending,result,review});
    pending=p;
  }
  assert.equal(pending.type,'decide');
  const returned=await call({release:pending.open.map(i=>changes[i].now)});
  const studies=[];
  let request=await call({follow:next.practice});
  while(!request.stop){
    assert(studies.length<4);
    const signal=admission(next.practice[request.which],next.hidden);
    studies.push({request,signal});
    request=await call({signal});
  }
  const answer=await call({exam:next.exam});
  return {initial,work,pending,returned,studies,request,answer};
}

export async function trial(data,memory,arms=designs(memory)){
  const bundle=suite(),tracks={};
  for(const [name,[snapshot,control,flip]]of Object.entries(arms)){
    const {result,performance}=await leased(bundle,{memory:snapshot,control},async process=>{
      const out=[];
      for(const t of data)out.push(await one(process,ordered(t,flip)));
      return out;
    });
    const {state,...time}=performance;assert.deepEqual(state,{});
    tracks[name]={result,time};
  }
  return {tracks,manifest:bundle.manifest};
}
