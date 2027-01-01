// Synthetic C. The host sees the construction, the players see only a
// public screen, a menu, an action allowance and the ordinary response.
// A frozen run contains only one of the players.
import assert from 'node:assert/strict';
import {start,frame,change,solved,views} from './correspondence-world.mjs';
import {history,reportCost} from './reconstruct.mjs';
import {digest} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {tablet,focusHistory,intent,resolve} from '../../src/gsa/factors/reconstruction.mjs';

export const budget=32;
const menu=()=>[1,2,3,4];
const difference=(a,b)=>a.map((v,i)=>b[i]-v);
const representation=state=>({credit:false,frame:state,menu:menu()});
const sum=(xs,key)=>xs.reduce((n,t)=>n+t[key],0);

function specialist(){
  const state=tablet(),memory=focusHistory();
  let item,at=0;
  return {
    consider(input){
      item=intent(scan(input.frame),input.menu,state,memory,{});
      if(item)return {command:{d:item.d}};
    },
    commit({command}){assert.equal(item.d,command.d)},
    receive({frame,credit}){
      const receipt=resolve(state,memory,item,credit?null:scan(frame),credit,++at);
      return {receipt};
    }
  };
}
const round=t=>Math.round(t*1000)/1000;
export function episode(spec,view,factory,options,{remaining=budget,isolateRows=false,audit=false}={}){
  assert(views.includes(view));
  const w=start(spec);
  assert(!solved(w),'nontrivial task');
  const timer=process.cpuUsage(),t0=performance.now();
  const common=factory&&history(factory,options);
  const pilot=factory?common.learner:specialist();
  const setup=performance.now()-t0,work=process.cpuUsage(timer);
  const elapsed=[],entries=[];
  const clock=()=>{const {user,system}=process.cpuUsage();return [user,system]};
  let cpu=work.user+work.system,credit=false,image=frame(w,view);
  const initial=digest(image);
  const gate=(run)=>{
    const begin=clock(),m=performance.now();
    const value=run();
    const end=performance.now();
    const [u,v]=difference(begin,clock());
    cpu+=u+v;
    return [value,end-m];
  };
  const readings=[];
  let failed;
  for(;remaining>0;remaining--){
    const input={frame:structuredClone(image),menu:menu(),remaining};
    const [proposal,first]=gate(()=>{
      try{return pilot.consider(input)}
      catch(error){
        // Examiner only. Do not continue the failed episode or let a
        // different reader generate a move. Keep every completed step.
        if(!isolateRows||!common||error.message!=='Invalid value for rows'||
            !error.stack?.includes('binding-domains.mjs'))throw error;
        failed={reason:'invalid-binding-rows',at:entries.length+1};
      }
    });
    assert.equal(digest(input.frame),digest(image));
    if(!proposal){
      elapsed.push(round(first));
      break;
    }
    const {command}=proposal;
    assert.deepEqual(Object.keys(command),['d']);
    assert(input.menu.includes(command.d));
    const [_,apply]=gate(()=>pilot.commit({command}));
    change(w,command.d,view);credit=solved(w);
    const result=credit?null:frame(w,view);
    const unchanged=!credit&&digest(image)===digest(result);
    const response=credit?{credit}:representation(structuredClone(result));
    const [review,learn]=gate(()=>pilot.receive(response));
    elapsed.push(round(first+apply+learn));
    entries.push({d:command.d,unchanged,credit});
    if(!common)readings.push(review.receipt);
    if(credit)break;
    image=result;
  }
  const base={initial,credit,actions:entries.map(x=>x.d),quiet:entries.flatMap((t,i)=>t.unchanged?[i+1]:[]),
    setup:round(setup),elapsed,cpu};
  if(!common)return {...base,trace:digest(readings),stop:credit?'credit':remaining?'no-proposal':'limit'};
  const {events,times}=common.report();
  const costs=events.map(reportCost);
  assert.equal(events.length+Number(!!failed),elapsed.length);
  const detail=events.map(({proof:p,review:r},i)=>{
    const t=p.attempts.find(t=>t.terms)?.terms;
    const f=p.forecasts.find(x=>x.predictions||x.change==='move-focus');
    const a=r?.reads.find(x=>x.relation==='expression');
    if(entries[i]){
      assert.equal(p.command.d,entries[i].d);
      assert.equal(r.credit,entries[i].credit);
      if(f?.partial)assert(costs[i].spent.probes>0);
    }
    return {d:p.command?.d,before:t?.kind,first:t?.tested?.at(-1)?.length,
      ...t?.partition&&{partition:t.partition},
      ...t?.conjecture&&{hypothesis:t.conjecture,need:t.goal,at:t.holder,
        possible:t.open,charge:costs[i].spent,installed:!!t.trace},
      planned:p.project?.constraint,pre:f?.change,partial:f?.partial,inverse:f?.inverse,
      latency:f?.window,timing:a?.timing,status:a?.status,revision:a?.revision,end:a?.stop,lack:p.lack};
  });
  const spent=costs.length?Object.fromEntries(Object.keys(costs[0].spent).map(k=>[k,sum(costs.map(t=>t.spent),k)])):
    {search:0,walks:0,edges:0,investigations:0,probes:0,tests:0};
  const traceCosts=audit&&costs.map(({spent,branches},i)=>({spent,branches,
    purpose:detail[i].hypothesis?'inquiry':'selection',
    effort:events[i].proof.attempts.find(t=>t.terms)?.terms?.effort,
    grounding:events[i].proof.attempts.find(t=>t.terms)?.terms?.grounding,
    retained:events[i].proof.attempts.find(t=>t.terms)?.terms?.tested?.at(-1)?.retained}));
  return {...base,trace:digest(events),detail,spent,...traceCosts&&{work:traceCosts},
    branches:Math.max(0,...costs.map(t=>t.branches)),stop:failed?'exception':credit?'credit':events.at(-1).proof.lack??'limit',
    ...failed&&{failed},actor:times.map(t=>round(t.consider+t.commit+t.receive))
      .concat(failed?[elapsed.at(-1)]:[])};
}
export function replay(spec,view,run){
  const world=start(spec);
  assert.equal(digest(frame(world,view)),run.initial);
  assert(run.actions.length<=budget);
  const quiet=[];
  for(const [i,d]of run.actions.entries()){
    assert(!solved(world));
    const before=digest(frame(world,view));
    change(world,d,view);
    if(!solved(world)&&digest(frame(world,view))===before)quiet.push(i+1);
  }
  assert.deepEqual(quiet,run.quiet);
  assert.equal(solved(world),run.credit);
  return true;
}
