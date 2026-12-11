// Off score only. node scripts/ebg07/cell.mjs WALK_JSON OUT_DIR reference|candidate|deprived sic|sic-fallback
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {host,hash,walk} from './public.mjs';
import {productionExperiment} from '../../src/sic/production-experiment.ts';
const [file,dir,mode,solver]=process.argv.slice(2);
const read=f=>JSON.parse(readFileSync(f));
const {before,commands}=read(file);
assert.equal(before,155);
assert(commands.length>0 && commands.length<=10 && commands.every(x=>[1,2,3,4].includes(x)));
assert(['reference','candidate','deprived'].includes(mode) && ['sic','sic-fallback'].includes(solver));
Object.assign(productionExperiment,{mode:'candidate',targets:mode,fallback:'coupled'});
const sourceTree=execFileSync('git',['rev-parse','HEAD^{tree}'],{encoding:'utf8'}).trim();
assert(!execFileSync('git',['status','--porcelain','--','src','scripts/ebg07']).length);
mkdirSync(dir,{recursive:true});
const base=dir+'/'+mode+'-'+solver;
const started=new Date().toISOString();
let sequence=0, active=null, installed=0;
const refusals=[], orders=new Set();
// No modification of the production tree. A single call site in proposeRecording
// is wrapped in memory. Outside the imposed walk it calls the original unchanged.
globalThis.ebg07Select=(observation,rows,current,family,original)=>{
  const ordinal=sequence+1;
  const id=commands[ordinal-before];
  if(id!==undefined){
    assert.equal(observation.level_epoch,5);
    assert(observation.available_action_refs.includes('ACTION'+id));
    const proposal=walk(current,rows,'ACTION'+id);
    assert(proposal);
    active={ordinal,id,expected:proposal.expected,family};
    return proposal;
  }
  const regular=original();
  if(!regular && current.pending.length && current.node && current.preparations && !current.paths.length){
    refusals.push({ordinal,family,at:current.path.at(-1),pixels:current.pending.length,
      retained:current.preparations.map(p=>p.event?.retained??null),ref:observation.observation_ref});
  }
  return regular;
};
registerHooks({load(url,context,next){
  if(!url.endsWith('/src/sic/replay-access.ts'))return next(url,context);
  const source=readFileSync(new URL(url),'utf8');
  const call='const choice = chooseRecording(observation, rows, current);';
  assert.equal(source.split(call).length,2); installed++;
  return {format:'module-typescript',shortCircuit:true,source:source.replace(call,
    'const choice = globalThis.ebg07Select(observation,rows,current,family,()=>chooseRecording(observation, rows, current));')};
}});
crypto.randomUUID=()=>'98d555fa-6cf9-42fc-b483-9225bfc834d9';
const [{createNativeV6Runtime},{BrowserV6Agent},{V6AgentService},{defaultRecoveryPack},
  {ChoiceRationaleRecorder},{historicalReplayReferences,replayCampaignBudgets}]=await Promise.all([
  import('../../src/logos-engine/v6-native-runtime.ts'),import('../../src/runtime/v6-agent.ts'),
  import('../../src/runtime/v6-agent-service.ts'),import('../../src/sic/active-recovery.ts'),
  import('../sic-choice-rationale-audit.mjs'),import('../sic-replay-budgets.mjs')]);
assert.equal(installed,1);
const pinned='reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/';
const common=read(pinned+'laya_proto/common_frontier_policy.drm.json'),strategy=read(pinned+'morphology_policy/strategy.drm');
const budgets=replayCampaignBudgets('G50T',5,historicalReplayReferences(read('docs/architecture/sic-v8-level6-campaign-7bb9f152.json')),
  read('docs/architecture/sic-replay-reference-levels-20261126.json'));
assert.deepEqual(budgets.map(x=>[x.actions,x.activeTimeMs/1000]),[[33,28],[38,36],[77,83],[38,41],[60,73]]);
const pack={...defaultRecoveryPack,solver};
const service=new V6AgentService(async recovery=>createNativeV6Runtime({common,strategy},{recovery}));
const transport={request:operation=>service.handle(operation),reset(){},dispose(){}};
const game=host(),send=async request=>({...await game.send(request),gameCode:'G50T'});
const audit=new ChoiceRationaleRecorder({code:'G50T',sourceSha:sourceTree,instrumentationSha:sourceTree});
const digest=b=>createHash('sha256').update(JSON.stringify(b)).digest('hex');
const timeline=[],recoveries=[],levels=[],forced=[],withdrawals=[],stops=[],raw=[];
const compact=b=>({frame:b.frame,level:b.level,levelsCompleted:b.levelsCompleted,state:b.state});
const trace=event=>{
  if(!event||typeof event!=='object')return;
  if(['sic_fallback_primary_withdrawn','sic_fallback_primary_retained'].includes(event.kind)){
    const key=digest(event);
    if(!orders.has(key)){orders.add(key);withdrawals.push({at:sequence,...event});}
  }
  for(const item of Object.values(event))trace(item);
};
audit.write=x=>{
  if(x.kind==='executed' && x.sequence<=2)trace(x.availableDecision);
  if(x.kind==='stop')stops.push([x.sequence,x.reason]);
  if(x.kind==='action'){
    const facts=x.summary?.choice?.facts;
    if(facts?.targetDecision)assert.deepEqual(facts.targetDecision,x.rawChoice.facts.targetDecision);
    raw.push({kind:x.kind,level:x.level,sequence:x.sequence,command:x.command,family:x.family,
      external:!!commands[x.sequence-before],ref:x.decisionRef,summary:{choice:{facts}},
      receipt:{nativeCheck:x.receipt?.nativeCheck},projectionError:x.projectionError,
      ...(x.level===5?{publicBefore:compact(x.publicBefore),publicAfter:compact(x.publicAfter)}:{})});
  }
};
try {
  let board=await send({type:'load',code:'G50T',level:1}),total=0,operations=0;
  const begin=performance.now();
  function charge(){
    if(++operations>budgets[board.level-1].actions)throw Error('Operation limit');
  }
  async function recover(method){
    charge();
    const prior=board;
    board=await send({type:method});
    audit.recovery(method,agent.snapshot,prior,board);
    recoveries.push({kind:method,level:prior.level,sequence,publicBefore:compact(prior),publicAfter:compact(board)});
  }
  const agent=new BrowserV6Agent({transport,targetLevels:5,levelBudgets:budgets,parallelWorkers:1,
    resetLevel:async()=>{await recover('reset');return board;},
    canUndoAction:()=>!!board.canUndo,undoAction:async()=>{await recover('undo');return board;},
    recoveryConfiguration:()=>pack,getObservation:()=>board,canDispatch:()=>true,onState:state=>audit.onState(state),
    dispatch:async action=>{
      charge();
      assert(board.level<=5);
      const draft=audit.prepared(agent.snapshot,action,board);
      const n=++sequence;assert.equal(n,draft.sequence);
      if(commands[n-before]){
        assert.equal(active?.ordinal,n);assert.equal(active.id,action.id);
        assert.equal(active.family,agent.snapshot.trace.findLast(e=>e.kind==='sic_native_plan')?.family);
        forced.push(active);active=null;
      }
      const t=performance.now(),level=board.level;
      board=await send({type:'action',actionId:action.id,...(action.id===6?{data:action.data}:{})});
      const executionMs=performance.now()-t;
      timeline.push({n,level,id:action.id,frame:hash(board.frame),packet:digest(board),activeMs:Math.round(1000*agent.snapshot.activeSeconds)});
      audit.executed(draft,board);
      if(n%25===0||n>=before)console.log(n,action.id,level,Math.round(performance.now()-begin));
      return {observation:board,executionMs};
    }});
  for(const [idx,budget] of budgets.entries()){
    const start=agent.snapshot.activeSeconds;
    operations=0;
    let count;
    do {
      count=agent.snapshot.actionCount;
      await agent.run(budget.actions);
    }while(board.levelsCompleted<=idx && agent.snapshot.status==='paused' && agent.snapshot.actionCount>count && operations<budget.actions);
    const won=board.levelsCompleted>idx;
    levels.push({level:idx+1,won,actions:sequence-total,operations,activeMs:Math.round(1000*(agent.snapshot.activeSeconds-start)),budget});
    total=sequence;
    console.log(JSON.stringify(levels.at(-1)));
    if(!won || agent.snapshot.status==='stopped')break;
  }
  const final=agent.snapshot,wallMs=Math.round(performance.now()-begin);
  const {eventTrace}=audit.finalize(final);
  const lines=raw.flatMap(row=>[row,...recoveries.filter(r=>r.sequence===row.sequence)]);
  writeFileSync(base+'.jsonl',lines.map(x=>JSON.stringify(x)+'\n').join(''));
  const result={sourceTree,mode,solver,started,wallMs,levels,eventTrace,withdrawals,stops,forced,refusals,
    status:final.status,reason:final.reason,recoveries:recoveries.map(({kind,sequence})=>[kind,sequence]),timeline};
  writeFileSync(base+'.json',JSON.stringify(result,null,2)+'\n');
  console.log(mode,solver,sequence,final.status,final.reason,wallMs);
  assert.equal(forced.length,commands.length);assert.equal(raw.length,sequence);
}finally{game.close()}
