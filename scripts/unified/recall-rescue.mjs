// Real opening and one handover at most. K learns on its own commands.
// Unlike the assisted-prefix diagnostic, H never sees earlier images.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest} from './harness.mjs';
import {observationSeal,rescue} from './rescue.mjs';
import {runAdmissions} from './open-batches.mjs';
import {isolate,publicBoard} from './handover-probe.mjs';
import {creditEvidence,createAssociations} from '../../src/gsa/knowledge/common/role-evidence.mjs';

export const experiments={read:true,withhold:false};
export const settings={minimum:2,experiments,clock:'restart',authority:'latch-on-first-decline'};
function acquire(){
  const memory=createAssociations();
  return {
    after(frame,t){
      const relation=creditEvidence(frame,t);
      const cost=t.review.cost,extra=relation.bill;
      if(extra){
        assert(extra.branches+cost.branches<=32);
        for(const k of ['edges','tests'])assert(cost.left[k]>=extra[k]);
      }
      memory.learn(relation,t.proof.scope);
      return relation;
    },
    release(){return memory.exportFacts(settings.minimum)},
    claims(){return memory.claims()}
  };
}
export async function delegated(examples,values,budgets,start,advance,allow,motion,prefix){
  if(prefix)assert(!motion&&!allow);
  const handoff={allow,values},agent=prefix?.agent??await isolate(examples,handoff,undefined,motion);
  const offset=start.levelsCompleted,steps=[],notes=[];
  const counters=prefix?.complete?0:offset;
  let current=start,limit=budgets[0],enter=true,stats,examined;
  try{
    while(current.state!=='WIN'&&limit>0){
      if(enter){
        const first=prefix&&!steps.length;
        const board=publicBoard(current,counters,true);
        const intervention=first?prefix.intervention:'retain';
        const change=first&&!prefix.complete?{clock:0}:{};
        const started=await agent.send({type:'enter',intervention,board,...change});
        assert(started.entered);
        if(started.examined){assert(first&&!examined);examined=started.examined}
        enter=false;
      }
      const decision=await agent.send({type:'decision',left:limit});
      if(decision.abstain)break;
      notes.push(decision);
      const {request:q}=decision,before=current;
      if(q.type==='action'){
        assert.equal(current.state,'NOT_FINISHED');
        assert(current.availableActionIds.includes(q.actionId));
      }else assert(q.type==='undo'?current.canUndo:q.type==='reset');
      current=await advance(q);
      const board=publicBoard(current,counters,false);
      assert((await agent.send({type:'return',request:q,board})).observed);
      steps.push({level:before.level-offset,action:q.type==='action'?q.actionId:q.type,
        ...q.data&&{point:q.data},after:observationSeal(board,counters)});
      limit--;
      if(current.levelsCompleted>before.levelsCompleted){
        enter=true;limit=budgets[current.levelsCompleted-offset]??0;
      }
    }
    stats=await agent.finish();
  }finally{agent.close()}
  return {authority:'historical',won:current.levelsCompleted-offset,steps,notes,stats,
    questions:digest(notes.map(t=>t.question)),decisions:digest(notes),
    memoryDigest:digest(examples),donors:examples.length,input:digest(values),allow,...examined&&{examined}};
}
export async function examine(arm,code){
  assert(Object.hasOwn(experiments,arm));
  const allow=experiments[arm];
  const row=await rescue(code,{acquire,resume:(...args)=>delegated(...args,allow)});
  // No outcome of a controller is read to decide a transfer.
  if(row.history&&row.modelSteps){
    const first=row.history.notes[0];
    if(first)assert.deepEqual(first.spatial.landmarks,
      allow?row.retention.held.map(t=>digest(t.pattern)):[]);
  }
  return row;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runAdmissions(import.meta.url,Object.keys(experiments),examine,settings);
