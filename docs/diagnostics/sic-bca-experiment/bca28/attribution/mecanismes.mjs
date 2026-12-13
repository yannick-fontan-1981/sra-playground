// Compare only the first search and execution of its proposal, starting from
// the real level and the saved role receipts of the preceding levels.
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const script=pathToFileURL(resolve('docs/diagnostics/sic-bca-experiment/bca28/transfert.mjs')).href;
const controls=globalThis.ctrl={};
const hook=registerHooks({load(url,ctx,next){
 const r=next(url,ctx);
 function edit(a,b){
  const src=String(r.source);
  assert.equal(src.split(a).length,2,a);
  r.source=src.replace(a,b);
 }
 if(url.endsWith('/coherence-access.ts')){
  edit('    if(m.exchanges)return travel*3.5','    if(globalThis.ctrl.onlyDistance)return travel*(m.exchanges?3.5:2);if(m.exchanges)return travel*3.5');
  edit('  m.refutedTransitions=rejectedForecasts(access.scope,disputes);',`
    globalThis.ctrl.bound++;
    globalThis.ctrl.mutate(m,access);
    m.refutedTransitions=rejectedForecasts(access.scope,disputes);`);
  edit('s.actors.includes(c)),rank}});','s.actors.includes(c)),rank:globalThis.ctrl.defaultOrder?undefined:globalThis.ctrl.flat?()=>0:rank}});');
  edit('const claims=explainRoute(m,access,line);',`
    globalThis.ctrl.physical=line.length;
    const claims=globalThis.ctrl.skip?line.map(()=>[]):explainRoute(m,access,line);
    globalThis.ctrl.accepted=!!claims;`);
 }
 if(url.endsWith('/observed-relay-plan.ts')){
  edit('      if(options.objective?.admit&&!options.objective.admit(branch.state))continue;',`
      if(globalThis.ctrl.noHandover && model.gates.some(({control:c})=>(
        node.branch.state.actors.includes(c)&&branch.state.loads.includes(c)||
        node.branch.state.loads.includes(c)&&branch.state.actors.includes(c))))continue;
      if(options.objective?.admit&&!options.objective.admit(branch.state))continue;`);
  edit('    const node=dequeue(queue);','    globalThis.ctrl.nodes++;const node=dequeue(queue);');
 }
 if(url.endsWith('/observed-actor-composition.ts')){
  edit('otherSituations(memory.explanations??[],o.observation_ref,access.claims)','globalThis.ctrl.noMemory?[]:otherSituations(memory.explanations??[],o.observation_ref,access.claims)');
  edit('explainSuccess(access.source,access.observations,a.observation_ref)','globalThis.ctrl.noMemory?[]:explainSuccess(access.source,access.observations,a.observation_ref)');
 }
 if(url===script){
  const src=String(r.source);
  r.source=src.slice(0,src.indexOf('  if(id===11&&!variant&&!negative)')).replace('async function exercise','export async function exercise')+`
    const actions=[];
    const budget=id===10?150:240;
    while(actions.length<budget){
     const p=await family.propose(b.o,b.rows,{},budget-actions.length);
     if(!family.state().relayField?.access||!p?.steps?.length)return {verdict:'no access plan',actions};
     for(const [i,step] of p.steps.entries()){
      const gate=await family.before(p,i,{frame_rows:b.rows},b.o);
      if(!gate.admitted)return {verdict:'guard',actions};
      const act=step.action;
      const actionId=Number(act.action_ref.slice(6));
      const result=backend.dispatch({type:'action',actionId,data:act.data});
      revision++;
      const a=await read(result);
      const verdict=await family.after(p,i,b.o,a.o,b.rows,a.rows,[]);
      await family.record(b.o,a.o,act,b.rows,a.rows,p,i,[]);
      actions.push([actionId,act.data?.x??null,act.data?.y??null,a.o.frame_hash]);
      if(!verdict.matched)return {verdict:'mismatch',actions};
      if(result.levelsCompleted>start.levelsCompleted)return {verdict:'credit',actions,proofs:family.state().transfer.explanations?.length??0};
      b=a;
      if(verdict.seal_prefix)break;
     }
    }
    return {verdict:'limit',actions};
  }`;
 }
 return r;
}});
const {exercise}=await import(script);
const all=[];
for(const id of [11,10]){
 let base;
 for(const [mode,mutate] of Object.entries({
   full:()=>{},noChecks:()=>{controls.skip=true},noProofs:()=>{controls.noMemory=true},
   noHiddenImpulse:(m,a)=>{m.observedPistons={...m.observedPistons};delete m.observedPistons[a.covered]},
   ...(id===10?{
    noActorPiston:m=>{m.actorPiston=false},
    noPull:m=>{m.pull=m.pull.map(()=>false)}
   }:{
    noHandover:()=>{controls.noHandover=true},noSwap:m=>{delete m.exchanges},
    noReflection:m=>{m.trigger=''},
    noLoadSupport:m=>{m.observedLoadSupport=false}
   }),
   ordinaryOrder:()=>{controls.defaultOrder=true},distanceOnly:()=>{controls.onlyDistance=true},flatRanking:()=>{controls.flat=true}
 })){
   Object.assign(controls,{bound:0,nodes:0,mutate,noHandover:false,onlyDistance:false,defaultOrder:false,physical:0,accepted:false,flat:false,skip:false,noMemory:false});
   const {actions,verdict,proofs}=await exercise(id);
   const digest=createHash('sha256').update(JSON.stringify(actions)).digest('hex');
   if(mode==='full'){assert.equal(verdict,'credit');base=digest}
   const {nodes,bound,physical,accepted}=controls;
   const result={id,mode,bound,nodes,physical,accepted,verdict,n:actions.length,same:digest===base,proofs,digest};
   all.push(result);console.log(id,mode,nodes,physical,accepted,verdict,actions.length,result.same,proofs);
   writeFileSync(process.argv[2],JSON.stringify(all,null,2)+'\n');
 }
}
hook.deregister();
