// Adapted from IV-03. No growing fork archive. Observe the public cell outside the actor too.
// The solver never receives the recording. Reuse the receipt collector of the native audit.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createSs11Backend} from '../../../../src/games/sinking-star-ss11.ts';
import {createNativeV6Runtime} from '../../../../src/logos-engine/v6-native-runtime.ts';
import {BrowserV6Agent} from '../../../../src/runtime/v6-agent.ts';
import {V6AgentService} from '../../../../src/runtime/v6-agent-service.ts';
import {defaultRecoveryPack} from '../../../../src/sic/active-recovery.ts';
import {ChoiceRationaleRecorder} from '../../../../scripts/sic-choice-rationale-audit.mjs';
import {createObservedActorComposition,observedActorCompositionId} from '../../../../src/sic/observed-actor-composition.ts';
import {publicActionLabels as label} from '../../../../src/sic/public-command-label.ts';

export const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const path='../../../../reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/';
const [common,strategy]=await Promise.all(['laya_proto/common_frontier_policy.drm.json','morphology_policy/strategy.drm']
  .map(async f=>JSON.parse(await readFile(new URL(path+f,import.meta.url),'utf8'))));
const short=ref=>ref.slice(ref.indexOf(':revision:')+10);

export async function isolated({h,o,rows,remaining}){
  const family=createObservedActorComposition();
  family.restore(h);
  return family.propose(o,rows,[],remaining);
}

// Re-identify the piece from its learned footprint, allowing one selection mark.
// Require a unique match. An unrelated change elsewhere cannot prove entry.
function locate(frame,shape,actor){
  if(!shape?.inks.includes(actor)||shape.mask.length<3)return null;
  const {mask,phase,pitch}=shape,candidates=[];
  for(let y=phase[1];y+pitch<=frame.length;y+=pitch){
    for(let x=phase[0];x+pitch<=frame[y].length;x+=pitch){
      const count=mask.filter(i=>frame[y+Math.floor(i/pitch)][x+i%pitch]===actor).length;
      if(count>=mask.length-1)candidates.push([(x-phase[0])/pitch,(y-phase[1])/pitch]);
    }
  }
  return candidates.length===1?candidates[0]:null;
}

export async function run({observer,intervention,limit=80,continuation}={}){
  const backend=createSs11Backend();
  let board=await backend.dispatch({type:'load',code:'SS11'}), runtime, ticket, overhead=0, interventionMs=0;
  const service=new V6AgentService(async recovery=>{
    runtime=await createNativeV6Runtime({common,strategy},{recovery});
    if(intervention){
      // plan() restores each family from the graph. Apply a disposable candidate
      // only after this restore. The owner, arbitration and native guards still decide.
      const owner=runtime.families.find(f=>f.id===observedActorCompositionId);
      const original=owner.propose.bind(owner);
      owner.propose=async(o,rows,inputs,remaining,execution)=>{
        const t=performance.now();
        const candidate=await intervention(structuredClone({o,rows,h:owner.state(),remaining}));
        if(candidate)owner.restore(candidate.state);
        interventionMs+=performance.now()-t;
        try {return await original(o,rows,inputs,remaining,execution);}
        finally {
          if(candidate?.temporary){
            const list=owner.state().guarded;
            const i=list.lastIndexOf(candidate.temporary);
            assert.ok(i>=0);
            list.splice(i,1);
          }
        }
      };
    }
    return runtime;
  });
  const audit=new ChoiceRationaleRecorder({code:'SS11'});
  audit.write=()=>{};
  const receipts=[],batches=[],commands=[],snapshots={};
  const transport={async request(op){
    const result=await service.handle(op);
    ticket=result.ticket;
    return result;
  },reset(){},dispose(){}};
  const observe=(method,...args)=>{
    if(!observer)return;
    const start=performance.now();
    observer[method](...structuredClone(args));
    overhead+=performance.now()-start;
  };
  const agent=new BrowserV6Agent({transport,parallelWorkers:1,recoveryConfiguration:()=>({...defaultRecoveryPack,solver:'sic'}),
    getObservation:()=>board,canDispatch:()=>true,onState:state=>audit.onState(state),
    dispatch:async action=>{
      const draft=audit.prepared(agent.snapshot,action,board),p=draft.availableDecision.proposal;
      assert.equal(draft.decision.family,observedActorCompositionId);
      const {actionIndex:index,actionRef:command,observationRef:before,decisionRevision:revision}=ticket;
      const {choice,why,expected}=p.steps[index].resolutionExplanation;
      assert.equal(draft.decisionRef,before);
      assert.equal(choice.facts.command,command);
      assert.equal(choice.facts.index,index);
      assert.equal(p.actions[index].action_ref,command);
      assert.equal(digest(board.frame).slice(0,16),before.split(':').at(-1));
      const startFrame=digest(board.frame),n=draft.sequence;
      const beforeAct={n,before,startFrame,index,command,revision,why,check:expected,
        remaining:runtime.remaining(),shape:structuredClone(runtime.families.find(f=>f.id===observedActorCompositionId).state().shape),
        binding:p.binding.observation_ref,offer:p.offer,released:p.actions.map(a=>a.action_ref),
        facts:choice.facts,criterion:choice.criterion,evidence:choice.evidence};
      observe('prepare',beforeAct);
      commands.push(structuredClone(action));
      const issued=performance.now();
      board=await backend.dispatch({type:'action',actionId:action.id,...(action.id===6?{data:action.data}:{})});
      const executionMs=performance.now()-issued;
      audit.executed(draft,board);
      draft.iv=beforeAct;
      return {observation:board,executionMs};
    },
    onAcquired(state){
      audit.onState(state);
      const draft=audit.drafts.get(state.sequence);
      assert.ok(draft.acquired&&!draft.projectionError,draft.projectionError);
      const {iv,receipt}=draft, {matched,reason,observationRef:after,observationFacts}=receipt.nativeCheck;
      const endFrame=digest(board.frame);
      assert.equal(endFrame.slice(0,16),after.split(':').at(-1));
      const effect={after,matched,reason,endFrame,
        from:locate(draft.before.frame,iv.shape,iv.facts.actor),to:locate(board.frame,iv.shape,iv.facts.actor),
        selection:observationFacts?.kind==='stationary_selection'&&observationFacts.beforeRef===iv.before
          &&observationFacts.afterRef===after&&observationFacts.target===iv.facts.select,
        credit:board.levelsCompleted>draft.before.levelsCompleted,pixels:receipt.changes.totalPixels,
        transition:digest([iv.startFrame,draft.action,board.frame,board.frames,board.state,board.levelsCompleted])};
      if(effect.from&&effect.to){
        const {phase,pitch}=iv.shape;
        const cell=(x,y)=>[x,y].map((c,i)=>Math.floor((c-phase[i])/pitch)).join(',');
        const actorCells=[effect.from.join(','),effect.to.join(',')];
        const changed=new Set();
        board.frame.forEach((row,y)=>row.forEach((pixel,x)=>{
          if(pixel!==draft.before.frame[y][x]&&!actorCells.includes(cell(x,y)))changed.add(cell(x,y));
        }));
        effect.otherChanges=[...changed].sort();
      }
      observe('acquire',effect);
      receipts.push({n:iv.n,index:iv.index,revision:iv.revision,command:label[iv.command],criterion:iv.criterion,
        before:short(iv.before),after:short(after),transition:effect.transition,pixels:effect.pixels,matched,reason,
        choice:iv.offer.kind,plan:iv.released.map(a=>label[a]),credit:effect.credit});
      delete draft.availableDecision;
      delete draft.acquiredState;
      delete draft.rawChoice; delete draft.knownEvidence; delete draft.receipt; delete draft.decision;
      const old=audit.drafts.get(state.sequence-17); if(old){delete old.before;delete old.after;}
    }
  });
  function project(){
    const timeline=audit.history.within(agent.snapshot.sessionId).flatMap(l=>l.timeline);
    assert.equal(timeline.length,receipts.length);
    const triplets=timeline.map(({action,rationale:why,expected:check,result:observed,check:verdict})=>{
      const {iv}=audit.drafts.get(action);
      assert.equal(iv.why,why,'pre-action Why '+action);
      assert.equal(iv.check,check,'pre-action Check '+action);
      assert.equal(verdict.matched,receipts[action-1].matched);
      return {why,check,observed};
    });
    return triplets;
  }
  const start=performance.now();
  try{
    let stop;
    while(true){
      const before = agent.snapshot.actionCount;
      const lastCredit = receipts.findLast(ticket => ticket.credit)?.n ?? 0;
      const remaining = continuation ? continuation.perLevel - (before - lastCredit) : limit - before;
      if (remaining <= 0) { stop = 'comparison cap'; break; }
      await agent.run(Math.min(16, remaining));
      const s=agent.snapshot;
      assert.notEqual(s.status,'error',s.message);
      assert.equal(s.sicActionCoverage.sicOnly,s.actionCount);
      batches.push({actions:s.actionCount,credits:board.levelsCompleted,closed:s.cycles,status:s.status});
      if(s.actionCount%80===0) snapshots[s.actionCount]=structuredClone(project());
      console.log("checkpoint",s.actionCount,board.levelsCompleted,s.cycles,s.status);
      if (board.levelsCompleted >= (continuation?.credits ?? 1)) { stop = 'target credit'; break; }
      if (s.status !== 'paused') { stop = s.message; break; }
      if (s.actionCount === before) { stop = 'no new command'; break; }
    }
    const triplets=project();
    return {commands,receipts,triplets,batches,snapshots,stop,overhead,interventionMs,wall:performance.now()-start,
      source:agent.snapshot.sourceDigest,trace:audit.eventHash.copy().digest('hex')};
  }finally{agent.dispose()}
}
