// Native service boundary. This module never imports the target or the answer key.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {BrowserV6Agent} from '../../../../src/runtime/v6-agent.ts';
import {V6AgentService} from '../../../../src/runtime/v6-agent-service.ts';
import {V6_REFERENCE_COMMIT} from '../../../../src/runtime/v6-agent-protocol.ts';
import {createNativeV6Runtime} from '../../../../src/logos-engine/v6-native-runtime.ts';
import {defaultRecoveryPack} from '../../../../src/sic/active-recovery.ts';

export const sha = b => createHash('sha256').update(b).digest('hex');
export const digest = o => sha(JSON.stringify(o));
export const gel = JSON.parse(readFileSync(new URL('gel.json', import.meta.url)));
const base = new URL('../../../../reference/v6/'+V6_REFERENCE_COMMIT+'/source/agents/yf_arc3_v6/', import.meta.url);
const [common, strategy] = Object.entries(gel.policies).map(([path, expected]) => {
  const bytes = readFileSync(new URL(path,base));
  assert.equal(sha(bytes),expected);
  return JSON.parse(bytes);
});
const recovery = {...defaultRecoveryPack,solver:'sic'};
assert.equal(V6_REFERENCE_COMMIT, gel.referenceV6);
assert.deepEqual(recovery, gel.recovery);

export async function session(game, mask, emit) {
  assert.ok(Object.hasOwn(gel.sourceDigest,mask));
  let runtime, issued, acquired=0, sent=0, before;
  const service = new V6AgentService(async config => {
    assert.deepEqual(config,recovery);
    assert.ok(!runtime);
    runtime = await createNativeV6Runtime({common,strategy},mask==='all'?
      {recovery:config}:{recovery:config,coherenceEvidence:mask});
    assert.equal(runtime.sourceDigest,gel.sourceDigest[mask]);
    return runtime;
  });
  // Copy the family state, never call propose/restore from the host.
  const memory = () => structuredClone(runtime.families.find(f=>f.id==='sic_measure_and_match').state());
  const publicView = ({frame,frames,palette,state,availableActionIds,level,levelsCompleted}) =>
    structuredClone({frame,frames,palette,state,availableActionIds,level,levelsCompleted,
      gameCode:'BLND',levelCount:1,canUndo:false,canSelectLevel:false,defaultFps:10});
  let current=publicView(await game.initial());
  const transport = {
    async request(op) {
      if(op.type==='init') {
        assert.deepEqual(op.budgets,gel.budgets);
        assert.deepEqual(op.recovery,recovery);
      }
      if(op.observation) {
        assert.deepEqual(Object.keys(op.observation).sort(),['availableActionIds','frame','frames','level',
          'levelsCompleted','palette','state','stepIndex']);
        assert.equal(op.observation.stepIndex,sent);
      }
      if(op.type==='advance') assert.equal(op.ticketId,issued.id);
      const result=await service.handle(structuredClone(op));
      const s=result.snapshot;
      if(op.type==='init') {
        assert.deepEqual(memory(),{});
        emit({type:'init',node:process.version,mask,sourceDigest:s.sourceDigest,reference:gel.reference,
          budgets:op.budgets,recovery,sessionId:op.sessionId,groups:s.coverage.sourceGroups,memory:memory()});
      }
      if(op.observation) {
        before=digest(op.observation);
        emit({type:'view',hash:before,image:digest(op.observation.frame),packet:op.observation});
      }
      if(op.type==='advance') {
        acquired++;
        emit({type:'return',n:acquired,ticket:op.ticketId,hash:before,executionMs:op.executionMs,
          outcome:s.trace.findLast(t=>t.kind==='actual_outcome'&&t.action===acquired)??null,
          click:s.lastClickReturn??null,activeSeconds:s.activeSeconds,memory:memory(),boundary:result.kind,
          reason:result.reason,graph:s.graphChain});
      }
      issued=result.ticket;
      if(issued) {
        const plan=s.trace.findLast(t=>t.kind==='sic_native_plan');
        const guard=s.trace.findLast(t=>t.kind==='before_guard');
        emit({type:'ticket',n:sent+1,hash:before,ticket:issued,phase:result.phase,
          family:guard?.family??plan?.family??s.lastDecision,guard,plan,
          step:s.proposal?.steps?.[issued.actionIndex],selection:s.sicFamilySelection,prefix:s.prefix,
          activeSeconds:s.activeSeconds,memory:memory()});
      }
      return structuredClone(result);
    },
    reset(){},dispose(){},
  };
  const {levelActionCaps:[actions],levelActiveTimeCapsMs:[activeTimeMs],parallelWorkers}=gel.budgets;
  const agent=new BrowserV6Agent({
    levelBudgets:[{actions,activeTimeMs}],parallelWorkers,transport,
    recoveryConfiguration:()=>recovery, getObservation:()=>current, canDispatch:()=>true, onState(){},
    async dispatch(action) {
      assert.equal(action.id,6);
      assert.deepEqual(action.data,issued.data);
      assert.equal(sent,acquired);
      emit({type:'dispatch',n:++sent,id:issued.id,action});
      const start=performance.now();
      const next=await game.click(action.data.x,action.data.y);
      const executionMs=performance.now()-start;
      current=publicView(next);
      return {observation:current,executionMs};
    }
  });
  const start=performance.now();
  try {
    assert.ok(agent.snapshot.canRun);
    await agent.run(actions);
    const s=agent.snapshot;
    const error=s.status==='error'||sent!==acquired||sent!==s.actions||sent!==s.actionCount;
    const end={type:'end',status:s.status,reason:s.reason,message:s.message,state:current.state,
      credit:current.levelsCompleted,sent,acquired,actions:s.actions,activeSeconds:s.activeSeconds,
      wallMs:performance.now()-start,finalHash:before,error};
    emit(end);
    return end;
  } finally {agent.dispose();}
}
