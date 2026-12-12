// One native Solve All from L1. Run with Node 24, without a pre-recorded prefix.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createGameDispatcher} from '../src/runtime/native-game-dispatcher.ts';
import {BrowserV6Agent} from '../src/runtime/v6-agent.ts';
import {V6AgentService} from '../src/runtime/v6-agent-service.ts';
import {V6_MAX_RUN_ACTIONS, V6_REFERENCE_COMMIT} from '../src/runtime/v6-agent-protocol.ts';
import {createNativeV6Runtime} from '../src/logos-engine/v6-native-runtime.ts';
import {defaultRecoveryPack} from '../src/sic/active-recovery.ts';

// Like compare-source100, load the two local declarations used by the browser.
const base = new URL('../reference/v6/'+V6_REFERENCE_COMMIT+'/source/agents/yf_arc3_v6/', import.meta.url);
const load = async path => JSON.parse(await readFile(new URL(path,base),'utf8'));
const [common,strategy] = await Promise.all([
  load('laya_proto/common_frontier_policy.drm.json'), load('morphology_policy/strategy.drm'),
]);
const mask = process.argv[2] ?? 'all';
assert.ok(['all','without-gain','without-value','without-transfer','without-retention'].includes(mask));
const service = new V6AgentService(recovery => createNativeV6Runtime({common,strategy},mask==='all'?{recovery}:{recovery,coherenceEvidence:mask}));
const games = createGameDispatcher(async () => {throw Error('Unexpected legacy game');});
let current = await games.dispatch({type:'load',code:'PRSM'});
assert.deepEqual([current.level,current.levelsCompleted,current.levelCount,current.availableActionIds],[1,0,6,[6]]);
const recovery = {...defaultRecoveryPack,solver:'sic'};
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const events = [], runs = [];
let issued, limits, acquired = 0;
const initial = digest(current.frame);
const trajectory = createHash('sha256');

// Keep observations detached across the same strict service boundary in Node.
// Neither the game handle nor any diagnostic turn labels enter the solver.
const transport = {
  async request(operation) {
    if (operation.type==='init') {
      assert.ok(!limits);
      limits = operation.budgets;
    }
    if (operation.observation) {
      assert.deepEqual(Object.keys(operation.observation).sort(),
        ['availableActionIds','frame','frames','level','levelsCompleted','palette','state','stepIndex']);
      trajectory.update(JSON.stringify(operation.observation));
    }
    if (operation.type==='advance') assert.equal(operation.ticketId,issued.id);
    const result = await service.handle(structuredClone(operation));
    if (operation.type==='advance') acquired++;
    issued = result.ticket;
    return structuredClone(result);
  },
  reset(){}, dispose(){},
};

function outcomes(state) {
  for(const t of state.trace) {
    const event = t.kind==='actual_outcome' && events[t.action-1];
    if(!event?.forecast || event.outcome) continue;
    assert.equal(t.sic_plan,'sic-plan:'+event.observation);
    event.outcome={...t.resolutionObservation,matched:t.matched,reason:t.reason,after:t.observation_ref};
  }
}
function record(previous,next,action,authorization) {
  let pixels = 0;
  for (let y=0; y<64; y++) for (let x=0; x<64; x++) pixels+=Number(previous.frame[y][x]!==next.frame[y][x]);
  events.push({level:previous.level,action,...authorization,frames:next.frames.length,pixels,
    frame:digest(next.frame).slice(0,16),completed:next.levelsCompleted});
  if (events.length<=4 || events.length%50===0) console.error('PRSM_STEP',events.length,previous.level,action,authorization?.family);
  current = next;
}
const agent = new BrowserV6Agent({
  transport, recoveryConfiguration:()=>recovery,
  getObservation:()=>current, canDispatch:()=>true, onState(){},
  canResetLevel:()=>current.state==='NOT_FINISHED',
  async resetLevel(){
    record(current,await games.dispatch({type:'reset'}),'reset');
    return current;
  },
  async dispatch(action) {
    assert.equal(action.id,6);
    const plan = agent.snapshot.trace.findLast(t=>t.kind==='sic_native_plan');
    outcomes(agent.snapshot);
    const proof={};
    if(plan?.coherenceForecast) {
      assert.equal(plan.observationRef,issued.observationRef);
      assert.equal(plan.authority,'sicOnly');
      assert.equal(plan.coherenceForecast.control,[action.data.x,action.data.y].join(','));
      assert.deepEqual(issued.data,action.data);
      Object.assign(proof,{observation:plan.observationRef,forecast:structuredClone(plan.coherenceForecast),
        evidence:plan.need.evidence,ticket:issued.id,executionDigest:issued.nativeExecutionDigest});
    }
    const start = performance.now();
    const next = await games.dispatch({type:'action',actionId:action.id,data:action.data});
    const executionMs = performance.now()-start;
    record(current,next,[action.data.x,action.data.y],{...proof,family:plan?.family,
      revision:issued.decisionRevision,index:issued.actionIndex});
    return {observation:current,executionMs};
  },
});

try {
  // Same stop rule as #agent-solve-all, preserving the single session.
  assert.ok(agent.snapshot.canRun,agent.snapshot.message);
  while(current.state==='NOT_FINISHED' && agent.snapshot.canRun) {
    const before = current, count = acquired;
    await agent.run(V6_MAX_RUN_ACTIONS);
    const state = agent.snapshot;
    outcomes(state);
    runs.push({level:before.level,actions:acquired-count,status:state.status,
      completed:current.levelsCompleted,reason:state.reason});
    if (state.status==='error' || state.status==='stopped' ||
        (current.levelsCompleted<=before.levelsCompleted && current.level<=before.level)) break;
  }
  const s = agent.snapshot;
  const clicks = events.filter(e=>e.action!=='reset');
  const failure = s.status==='error'||!limits||s.actionCount!==clicks.length||acquired!==clicks.length||s.actions!==acquired;
  const report = {
    mask,sha:process.env.GITHUB_SHA??null,sourceDigest:s.sourceDigest,initial,recovery,limits,runs,
    outcome:failure?'integration_error':current.state==='WIN'?'win':'unfinished',
    state:current.state,level:current.level,levelsCompleted:current.levelsCompleted,
    status:s.status,reason:s.reason,message:s.message,
    issuedClicks:clicks.length,acquired,resets:events.length-clicks.length,
    unchanged:clicks.filter(e=>!e.pixels).length,
    firstAnimated:clicks.findIndex(e=>e.frames>1)+1||null,
    firstStableChange:clicks.findIndex(e=>e.pixels>0)+1||null,
    trajectory:trajectory.digest('hex'),activeSeconds:s.activeSeconds,
    tail:s.trace.slice(-12).map(({kind,family,reason,refused_command})=>({kind,family,reason,refused_command})),
    actions:s.actions,actionCount:s.actionCount,events,
  };
  console.log(JSON.stringify(report));
  if(failure) process.exitCode=1;
} finally {
  agent.dispose();
}
