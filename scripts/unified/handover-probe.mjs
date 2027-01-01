// Assisted-prefix diagnostic. Never use this as a native solver score.
import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {existsSync} from 'node:fs';
import {once} from 'node:events';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {trainingPacket} from './panel.mjs';
import {intact} from './intact-seals.mjs';
import {check,digest,read,save,game,sum} from './harness.mjs';
import {openCode} from './discovery-roster.mjs';
import {replay} from './replay.mjs';
import {accountFrom} from './rescue.mjs';
import {sourceRevision} from './project-occasions.mjs';
import {file as saved} from './rescue-verdict.mjs';

const visible=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
export function publicBoard(x,offset,initial){
  const b=visible(accountFrom(x,offset));
  return {...b,canUndo:!!x.canUndo,canReset:true,...!initial&&x.frames?.length>1&&{frames:x.frames}};
}
const req=x=>typeof x.action==='string'?{type:x.action}:
  {type:'action',actionId:x.action,...x.point&&{data:x.point}};
const same=(x,y)=>x&&y&&digest(req(x))===digest(req(y))&&x.after===y.after;
export function comparable(f,h){
  assert.equal(f.code,h.code);
  if(!f.hand||!f.modelCredits||f.hand.used||f.won>=h.won)return;
  const n=f.modelSteps,m=sum(h.cost.slice(0,f.modelCredits));
  if(f.steps[n-1]?.after!==h.steps[m-1]?.after)return;
  let agreed=0;
  while(agreed<n&&same(f.steps[agreed],h.steps[agreed]))agreed++;
  const complete=h.proof?.reached??h.reached;
  const lastCredit=complete.filter(i=>i<=agreed).at(-1)??0;
  return {n,m,agreed,lastCredit,won:f.modelCredits,opening:f.steps[n-1].after};
}

export async function isolate(examples,handoff,contrast,motion,access){
  if(contrast){
    assert(!handoff);
    assert(['factoredmodeljointcreditrecorded','factoredmodeljointcreditwatch'].includes(contrast.policy));
  }
  const child=fork(new URL('./handover-worker.mjs',import.meta.url),[],{
    windowsHide:true,execArgv:[],serialization:'advanced',env:{SystemRoot:process.env.SystemRoot,
      GSA_COMPOSE:'all',GSA_FOLD:'0',GSA_UNIFIED:contrast?.policy??intact.replace(/^counted-/,''),
      I1_ARM:'active',GSA_A11:'1',GSA_A12:'1',GSA_AN:'1',GSA_NIGHT:'228c',GSA_I16:'1',
      GSA_I11:'1',GSA_GOAL:'1',GSA_ADMISSION:'1',GSA_ROUTING:'1',GSA_I3:'1'}});
  let pending;
  const done=once(child,'exit');
  child.on('exit',()=>pending?.reject(Error('worker stopped')));
  child.on('message',x=>{assert(pending);const p=pending;pending=undefined;p.resolve(x)});
  const send=m=>new Promise((resolve,reject)=>{
    assert(!pending);pending={resolve,reject};if(m)child.send(m);
  });
  assert((await send()).ready);
  const start=await send({examples,handoff,...contrast&&{contrast},...motion&&{motion},...access&&{access}});
  assert(start.initialized);
  if(handoff)assert.equal(start.received,handoff.allow?handoff.values.length:0);
  return {send,async finish(discard=false){const stats=await send({type:'finish',...discard&&{discard:true}});assert.equal((await done)[0],0);return stats},
    close(){if(child.exitCode===null&&child.signalCode===null)child.kill()}};
}
export const profiles={
  original:{feed:'all',path:'original',full:true,clock:'original'},
  cold:{},number:{full:true},revision:{clock:'original'},both:{full:true,clock:'original'},
  level:{feed:'lastCredit'},levelnumber:{feed:'lastCredit',full:true},
  matched:{feed:'agreed'},matchednumber:{feed:'agreed',full:true},
  frame:{feed:'lastCredit',change:'onlyFrame'},dropframe:{feed:'lastCredit',change:'dropFrame'},
  forget:{feed:'lastCredit',change:'fresh'},
  ...Object.fromEntries(['courses','inferences','transmitted','credits','evidence','predictor','space','addresses']
    .concat(['laws','landmarks','travel'])
    .flatMap(key=>['only','omit'].map(mode=>[mode+key,{feed:'lastCredit',change:{mode,keys:[key]}}]))),
  onlyshapes:{feed:'lastCredit',change:{mode:'only',keys:['shapes']}},
  bothfacts:{feed:'lastCredit',change:{mode:'only',keys:['laws','landmarks']}}
};

export async function diagnose(f,h,examples,settings){
  const {code,levels,seed}=f,{budgets}=game.get(code);
  openCode(code);
  assert.equal(digest(examples),h.memoryDigest);
  const slot=comparable(f,h);assert(slot);
  const original=settings.path==='original',ref=original?h:f;
  const count=original?slot.m:slot.n,learn=settings.feed==='all'?count:slot[settings.feed]??0;
  assert(learn<=count&&(original||learn<=slot.agreed));
  const offset=settings.full?0:slot.won;
  const agent=await isolate(examples),device=dispatcher(seed),steps=[],cost=[0],notes=[];
  let x,entered=false,stats;
  async function enter(start){
    const intervention=start?settings.change??'retain':'retain';
    const clock=start?(settings.clock==='original'?count+slot.won:0):undefined;
    const board=publicBoard(x,start?offset:steps.length>=count?offset:0,true);
    assert((await agent.send({type:'enter',intervention,clock,board})).entered);
    entered=true;
  }
  try{
    x=await device.send({type:'load',code,level:1});
    assert.equal(digest(visible(x)),f.opening);
    while(x.state!=='WIN'&&cost.at(-1)<budgets[x.level-1]){
      const j=steps.length;
      if(j===count)assert.equal(digest(visible(x)),slot.opening);
      const train=j<learn,active=train||j>=count;
      let choice;
      if(active){
        if(!entered||j===count)await enter(j===count);
        const left=budgets[x.level-1]-cost.at(-1);
        choice=await agent.send({type:'decision',left});
        if(choice.abstain){assert(!train);break}
        if(train)assert.deepEqual(choice.request,req(ref.steps[j]));
        notes.push({at:j+1,left,...choice});
      }
      const q=active?choice.request:req(ref.steps[j]),before=x;
      assert(q.type==='action'?x.availableActionIds.includes(q.actionId):
        q.type==='undo'?x.canUndo:q.type==='reset');
      x=await device.send(q);
      const s={level:before.level,action:q.type==='action'?q.actionId:q.type,...q.data&&{point:q.data},
        ...q.type==='action'&&x.frames?.length>1&&{film:digest(x.frames),images:x.frames.length},
        changed:digest(before.frame)!==digest(x.frame),after:digest(visible(x))};
      if(j<count)assert(same(s,ref.steps[j]));
      steps.push(s);cost[cost.length-1]++;
      if(active)assert((await agent.send({type:'return',request:q,board:publicBoard(x,train?0:offset,false)})).observed);
      if(before.levelsCompleted<x.levelsCompleted){
        entered=false;
        if(x.levelsCompleted<levels)cost.push(0);
      }
    }
    stats=await agent.finish();
  }finally{device.close();agent.close()}
  const row=check({code,seed,levels,opening:f.opening,view:'native',policy:'assisted-counter-'+intact,
    hash:digest(steps),steps,state:x.state,cost,finished:x.state==='WIN',won:x.levelsCompleted});
  const proof=await replay(row);
  const first=notes.find(t=>t.at===count+1);
  return {...row,proof,notes,stats,learn,count,offset,first,
    suffix:steps.length-count,additional:row.won-slot.won,settings};
}
export async function measure(rows,names=Object.keys(profiles)){
  const h=read('docs/unified/evidence/U722b-intact.json.gz').run.records;
  const data=[];
  for(const f of rows){
    openCode(f.code);
    const prior=h.find(t=>t.code===f.code),slot=comparable(f,prior);if(!slot)continue;
    const examples=await trainingPacket(intact,f.code);
    const matrix={};
    for(const name of names){
      const settings=profiles[name];assert(settings);
      const x=await diagnose(f,prior,examples,settings);matrix[name]=x;
      if(name==='cold')assert.equal(x.hash,f.hash);
      if(name==='original')assert.equal(x.hash,prior.hash);
      if(name==='forget')assert.equal(x.hash,f.hash);
      console.log(f.code,name,x.learn,x.first?.request.data,x.first?.strategy,
        x.first?.compass,x.additional,x.suffix,Math.round(x.stats.time));
    }
    data.push({code:f.code,slot,matrix});
  }
  return data;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [output]=process.argv.slice(2);
  assert(output&&!existsSync(output));
  const t=read(saved);
  const results=await measure(t.items.map(t=>t.result));
  save(output,{source:sourceRevision(),node:process.version,basis:digest(t),profiles,results});
}
