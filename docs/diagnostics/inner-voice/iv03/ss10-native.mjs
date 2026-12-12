// Native L1 campaign. The observer receives copies after acquisition. An optional
// fork saves owner inputs for a later component test, never an altered command.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createSs10Backend} from '../../../../src/games/sinking-star-ss10.ts';
import {createNativeV6Runtime} from '../../../../src/logos-engine/v6-native-runtime.ts';
import {BrowserV6Agent} from '../../../../src/runtime/v6-agent.ts';
import {V6AgentService} from '../../../../src/runtime/v6-agent-service.ts';
import {defaultRecoveryPack} from '../../../../src/sic/active-recovery.ts';
import {ChoiceRationaleRecorder} from '../../../../scripts/sic-choice-rationale-audit.mjs';
import {bindContinuityPlan,collectContinuityReturn} from '../../../../scripts/sic-continuity-evidence.mjs';
import {createObservedActorComposition,observedActorCompositionId} from '../../../../src/sic/observed-actor-composition.ts';
import {experimentInstruction} from '../../../../src/sic/experiment-grammar.ts';

const location = '../../../../reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/';
const [common,strategy] = await Promise.all(['laya_proto/common_frontier_policy.drm.json','morphology_policy/strategy.drm']
  .map(async f=>JSON.parse(await readFile(new URL(location+f,import.meta.url),'utf8'))));

// Same projection as compare-source100.mjs, plus the expected phase captured BEFORE dispatch.
function snapshot(ticket, state, resets){
  const {level,decisionRevision,actionIndex,actionRef:action}=ticket;
  const t={level,decisionRevision,actionIndex,action,...(action==='ACTION6'?{data:ticket.data}:{}),resets};
  const p=state.proposal, plan=state.trace.findLast(e=>e.kind==='sic_native_plan');
  if(plan?.family!==observedActorCompositionId) return t;
  const {access,experiment}=p.offer, step=p.steps[actionIndex], tr=step.experimentStep;
  const a=t.actorPlan={strategy:plan.strategy,subjects:plan.need?.subjects??[],evidence:plan.need?.evidence??[]};
  if(access) {
    const {region,evidence,footing,landing}=access;
    a.access={region,evidence,footing,landing};
    t.forecast=step.supportAccess?'build':access.crossing&&step.to===p.offer.target?'reach':'prepare';
  }
  if(experiment){
    const {id,goal,transferred}=experiment;
    a.experiment={id,goal:goal.kind,holder:goal.holder,projected:tr?.projected?.length??0,
      subjectsBefore:tr?.before.subjects?.length,subjectsAfter:tr?.after.subjects?.length,
      controlHeld:goal.kind==='gain_access'&&!!tr&&(tr.after.loads.includes(goal.expected)||tr.after.reflectors.includes(goal.expected)),
      ...(goal.kind==='gain_access'&&tr?{reflectorHoldsAlone:tr.after.reflectors.includes(goal.expected)&&!tr.after.actors.includes(goal.expected)}:{}),
      transferred};
    t.forecast=experimentInstruction(experiment,tr).effect;
  }
  return structuredClone(t);
}

function choice(p){
  return {strategy:p?.offer?.kind??null, goal:p?.offer?.experiment?.goal.kind??null,
    prefix:p?.steps?.map(s=>[s.action.action_ref,s.action.data])??[]};
}

function saveProbes(owner, tickets, probes, experiment, edits){
  const original=owner.proposeInGroup.bind(owner);
  owner.proposeInGroup=async (group,o,rows,inputs,remaining,execution)=>{
    const source=tickets.at(-1)?.outcome, h=owner.state();
    // Only in an experimental run, after the acknowledged end of a measured
    // handoff, withdraw one reference at the next native planning boundary.
    // No action is supplied, forced or bypassed. The observer cannot invent
    // another witness or use evidence from a different board.
    if(experiment&&!edits.length&&source?.controlHoldingClaim&&
       h.riskExperiment?.link?.evidence===source.observation_ref&&o.observation_ref===source.observation_ref){
      const alternative=structuredClone(tickets.at(-1));
      delete h.riskExperiment.link.evidence;
      const restored=experiment(alternative);
      if(restored) {
        assert.equal(restored,source.observation_ref);
        h.riskExperiment.link.evidence=restored;
      }
      edits.push({after:tickets.length,restored:!!restored});
    }
    const test=source?.reason==='reserved_support_formed'&&h.pendingCrossing?'pendingCrossing'
      : source?.controlHoldingClaim&&h.riskExperiment?.link?.evidence===source.observation_ref?'access'
      : source?.experimentReturn?.effect==='check_transfer'&&h.transfer?.triggerEvidence===source.observation_ref?'triggerEvidence':null;
    const capture=test?structuredClone({test,at:tickets.length,group,o,rows,h,remaining,
      mechanisms:execution?.readObservedMechanisms?.()??[], budget:execution?.remainingLevelActions}):null;
    const proposal=await original(group,o,rows,inputs,remaining,execution);
    if(capture&&proposal&&!probes.some(x=>x.at===capture.at)) probes.push({...capture,original:choice(proposal)});
    return proposal;
  };
}

// An isolated copy, only once both campaigns have finished. Keep the parallel
// hypothesis and every other state entry intact. Compare the whole offer AND
// the first command, without claiming a different full-engine arbitration.
export async function withdraw(probe){
  const {test,at,group,o,rows,h,remaining,budget,mechanisms,original}=probe;
  async function replay(remove){
    const family=createObservedActorComposition(), state=structuredClone(h);
    if(remove==='pendingCrossing') delete state.pendingCrossing;
    if(remove==='access') delete state.riskExperiment.link.evidence;
    if(remove==='triggerEvidence') delete state.transfer.triggerEvidence;
    if(remove==='weightedAccess') delete state.transfer.weightedAccess;
    family.restore(state);
    return choice(await family.proposeInGroup(group,o,rows,[],remaining,{
      readObservedMechanisms:()=>mechanisms,remainingLevelActions:budget,yieldControl:()=>Promise.resolve()
    }));
  }
  const control=await replay();
  assert.deepEqual(control,original,'incomplete fork at '+at);
  const without=await replay(test);
  const changed=JSON.stringify(control.prefix[0])!==JSON.stringify(without.prefix[0]);
  return {at,test,control,without,changed,...(test==='access'?{withoutWeightedAccess:await replay('weightedAccess')}:{})};
}

export async function campaign(observer, experiment){
  const edits=[];
  const backend=createSs10Backend(), tickets=[], probes=[], trajectory=createHash('sha256');
  let board=await backend.dispatch({type:'load',code:'SS10',level:1});
  const service=new V6AgentService(async recovery=>{
    const runtime=await createNativeV6Runtime({common,strategy},{recovery});
    saveProbes(runtime.families.find(f=>f.id===observedActorCompositionId),tickets,probes,experiment,edits);
    return runtime;
  });
  let ticket, plan, before, resets=0, observerMs=0;
  const audit=new ChoiceRationaleRecorder({code:'SS10'});
  audit.write=()=>{};
  const transport={async request(operation){
    const result=await service.handle(operation);
    if(operation.type==='advance'){
      assert.equal(operation.ticketId,ticket.id);
      const returned=collectContinuityReturn(ticket,plan,result.snapshot.trace);
      const t={...before,...returned};
      tickets.push(t);
      if(observer){
        const started=performance.now();
        observer(structuredClone(t));
        observerMs+=performance.now()-started;
      }
    }
    ticket=result.ticket;
    plan=bindContinuityPlan(ticket,result.snapshot.trace,plan);
    return result;
  },reset(){},dispose(){}};
  const agent=new BrowserV6Agent({transport,parallelWorkers:1,targetLevels:5,actionsPerLevel:150,
    recoveryConfiguration:()=>({...defaultRecoveryPack,solver:'sic'}),getObservation:()=>board,
    canDispatch:()=>true,onState:state=>{
      audit.onState(state);
      // The recorder normally retains every raw snapshot for the offline audit.
      // Keep only the fields under test and frames of the current native prefix.
      const d=audit.drafts.get(state.sequence);
      if(d?.acquired) {
        delete d.acquiredState;
        delete d.availableDecision;
        delete d.knownEvidence;
        delete d.rawChoice;
        delete d.receipt;
        d.decision={resolutionEvidence:d.decision?.resolutionEvidence};
      }
      const old=audit.drafts.get(state.sequence-17);
      if(old) {delete old.before;delete old.after}
    },
    resetLevel:async()=>{
      const previous=board;
      board=await backend.dispatch({type:'reset'});
      audit.recovery('reset',agent.snapshot,previous,board);
      resets++;
      return board;
    },
    dispatch:async action=>{
      before=snapshot(ticket,agent.snapshot,resets);
      const draft=audit.prepared(agent.snapshot,action,board);
      const start=performance.now();
      board=await backend.dispatch({type:'action',actionId:action.id,...(action.id===6?{data:action.data}:{})});
      const executionMs=performance.now()-start;
      trajectory.update(JSON.stringify([action,board.frame,board.frames,board.level,board.levelsCompleted,board.state]));
      audit.executed(draft,board);
      return {observation:board,executionMs};
    }});
  const start=performance.now();
  try{
    for(let level=1;level<=5;level++){
      const count=tickets.length;
      do{
        const mark=tickets.length;
        await agent.run(150-(mark-count));
        assert.notEqual(agent.snapshot.status,'error',agent.snapshot.message);
        if(tickets.length===mark)break;
      }while(board.level===level&&tickets.length-count<150&&agent.snapshot.canRun);
      if(board.levelsCompleted!==level){if(experiment)break;assert.fail('incomplete native reference')}
    }
    const timeline=audit.history.within(agent.snapshot.sessionId).flatMap(l=>l.timeline);
    const rows=timeline.map(step=>{
      const draft=audit.drafts.get(step.action);
      assert.ok(draft.acquired&&!draft.projectionError,draft.projectionError);
      return {at:step.action,why:step.rationale,check:step.expected,observed:step.result,
        before:draft.decision?.resolutionEvidence?.why,expected:draft.decision?.resolutionEvidence?.expected,
        experiment:step.experiment?.effect,verified:step.experiment?.verifiedAccess,
        origin:draft.decision?.resolutionEvidence?.observations?.find(x=>x.primary)?.observationRef};
    });
    return {tickets,probes,rows,resets,edits,credits:board.levelsCompleted,trajectory:trajectory.digest('hex'),elapsed:performance.now()-start,observerMs};
  }finally{agent.dispose()}
}
