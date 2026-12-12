// Diagnostic bridge. The observer gets copies, never a mutable proposal or the return channel.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import {createNativeV6Runtime} from '../../../../src/logos-engine/v6-native-runtime.ts';
import {V6AgentService} from '../../../../src/runtime/v6-agent-service.ts';
import {BrowserV6Agent} from '../../../../src/runtime/v6-agent.ts';
import {defaultRecoveryPack} from '../../../../src/sic/active-recovery.ts';
import {ChoiceRationaleRecorder} from '../../../../scripts/sic-choice-rationale-audit.mjs';
import {ordinaryPresentation} from '../../../../src/sic/decision-reading.ts';
import {resultClauses} from '../../../../src/sic/resolution-language-en.ts';

const json = async path => JSON.parse(await readFile(new URL('../../../../'+path,import.meta.url)));
const src = 'reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/';
const [common,strategy,reference] = await Promise.all([
  json(src+'laya_proto/common_frontier_policy.drm.json'),json(src+'morphology_policy/strategy.drm'),
  json('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/LIFE.json')]);
function host(){
  const child=spawn('python3',['-B',fileURLToPath(new URL('./life-host.py',import.meta.url))],{stdio:['pipe','pipe','inherit']});
  const lines=createInterface({input:child.stdout})[Symbol.asyncIterator]();
  return {
    async dispatch(request){
      child.stdin.write(JSON.stringify(request)+'\n');
      const line=await lines.next();
      assert.ok(!line.done,'The Python game host stopped');
      const packet=JSON.parse(line.value);
      assert.ok(!packet.error,packet.error);
      return {...packet,gameCode:packet.code};
    },
    close(){ child.stdin.end(); }
  };
}

export function project(step,draft) {
  const knownEvidence=new Set(draft.knownEvidence);
  knownEvidence.add(draft.decisionRef);
  if (draft.receipt?.nativeCheck?.observationRef) knownEvidence.add(draft.receipt.nativeCheck.observationRef);
  const present=(field,clause,legacy)=>ordinaryPresentation({
    field,clause,legacy,knownEvidence,choice:step.choice,gameCode:draft.before.gameCode,palette:draft.before.palette,
    returnedRef:field==='result'?step.reasoning?.evidenceRef:undefined,
    projectedPaths:field==='expectation'?step.projectedPaths:undefined
  },step.reading);
  const observed=resultClauses(step).map(c=>present('result',c,step.result));
  return {why:present('reason',step.reasoning?.why,step.rationale),
    check:present('expectation',step.reasoning?.expected,step.expected),
    observed:observed.find(item=>item.status==='composed_qualified')??observed[0]??present('result',undefined,step.result)};
}

export async function capture(hook, target=3) {
  const game=host(), hash=createHash('sha256'), plans=[], phases=[], series=[];
  let solver;
  const service=new V6AgentService(async recovery=>(solver=await createNativeV6Runtime({common,strategy},{recovery})));
  const audit=new ChoiceRationaleRecorder({code:reference.code});
  audit.write=()=>{};
  let board=await game.dispatch({type:'load',code:reference.code,level:1});
  const start=performance.now();
  const agent=new BrowserV6Agent({
    transport:{request:op=>service.handle(op),reset(){},dispose(){}},targetLevels:target,
    levelBudgets:reference.levelStats.slice(0,target).map(l=>l.budget),parallelWorkers:1,
    recoveryConfiguration:()=>({...defaultRecoveryPack,solver:'sic'}),
    getObservation:()=>board,canDispatch:()=>true,onState:state=>{
      audit.onState(state);
      const draft=audit.drafts.get(state.sequence);
      if (draft?.acquired) delete draft.acquiredState;
    },
    dispatch:async action=>{
      const snapshot=agent.snapshot, draft=audit.prepared(snapshot,action,board);
      delete draft.availableDecision; // keep the captured rationale, not a duplicate of the cumulative solver trace
      const p=snapshot.proposal;
      const plan=snapshot.trace.findLast(e=>e.kind==='sic_native_plan');
      assert.ok(plan && plan.family===p.kind);
      plans.push([plan.family,plan.strategy,p.actions.length,!!p.native_composition_dependency]);
      const family=solver.families.find(f=>f.id===p.kind);
      const before=structuredClone({n:draft.sequence,before:board,decision:draft.decision,proposal:p,action,
        state:family.state(),obs:solver.observation,knownEvidence:[...draft.knownEvidence]});
      const prepared=hook?.before(before);
      const issued=performance.now();
      board=await game.dispatch({type:'action',actionId:action.id,data:action.data});
      const executionMs=performance.now()-issued;
      hash.update(JSON.stringify([action,board.frame,board.frames,board.level,board.levelsCompleted,board.state]));
      audit.executed(draft,board);
      if(hook) phases.push(hook.after(prepared,structuredClone(board)));
      return {observation:board,executionMs};
    }});
  try {
    for(let i=0;i<target;i++){
      const before=agent.snapshot.actionCount;
      await agent.run(reference.levelStats[i].budget.actions);
      const {status,message,reason,actionCount}=agent.snapshot;
      assert.ok(board.levelsCompleted>i,[i+1,status,message,reason,actionCount].join(' '));
      const digest=hash.copy().digest('hex');
      assert.equal(digest,reference.levelStats[i].prefixHash);
      series.push({actions:actionCount-before,hash:digest});
    }
    const result=audit.finalize(agent.snapshot);
    assert.ok(result.rationaleAudit.coverageComplete);
    const steps=audit.history.within(agent.snapshot.sessionId).flatMap(l=>l.timeline);
    const fields=steps.map(step=>project(step,audit.drafts.get(step.action)));
    assert.equal(fields.length,plans.length);
    return {series,plans,fields,phases,ms:Math.round(performance.now()-start)};
  } finally { agent.dispose();game.close(); }
}
