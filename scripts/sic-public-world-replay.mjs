import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const sha = data => createHash('sha256').update(JSON.stringify(data)).digest('hex');

export async function loadNative(reference) {
  if(reference) await substituteReference(reference);
  const base=new URL('../reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/',import.meta.url);
  const json=async path=>JSON.parse(await readFile(new URL(path,base),'utf8'));
  const [runtime,browser,service,recovery,common,strategy]=await Promise.all([
    import('../src/logos-engine/v6-native-runtime.ts'),import('../src/runtime/v6-agent.ts'),
    import('../src/runtime/v6-agent-service.ts'),import('../src/sic/active-recovery.ts'),
    json('laya_proto/common_frontier_policy.drm.json'),json('morphology_policy/strategy.drm'),
  ]);
  return {...runtime,...browser,...service,...recovery,common,strategy};
}

async function substituteReference(reference) {
  assert.match(reference,/^[0-9a-f]{8,40}$/);
  const {execFileSync}=await import('node:child_process');
  const {registerHooks}=await import('node:module');
  const entryPoints=['src/sic/observed-actor-composition.ts','src/sic/guarded-ferry.ts'];
  const allowed=[...entryPoints,'src/sic/anchored-aura.ts','src/sic/anchored-aura.drm.json',
    'src/sic/condition-composition.ts','src/sic/observed-relay-plan.ts','src/sic/causal-frontier.ts','src/sic/contingent-plan.ts',
    'src/sic/observed-pixel-transport.ts','src/sic/observed-support-ledger.ts'];
  const changed=execFileSync('git',['diff','--name-only',reference,'--','src'],{encoding:'utf8'}).trim().split(/\r?\n/).filter(Boolean);
  // Override the changed consumers as well as any shared contract present in
  // both revisions. A pre-contract entry point never imports the new files.
  assert.ok(changed.every(path=>allowed.includes(path)));
  const sources=new Map();
  for(const path of changed){
    const files=execFileSync('git',['ls-tree','--name-only',reference,'--',path],{encoding:'utf8'}).trim();
    if(files) sources.set(path,execFileSync('git',['show',reference+':'+path]));
  }
  registerHooks({load(url,context,next){
    const loaded=next(url,context);
    const pathname=new URL(url).pathname;
    const path=[...sources.keys()].find(file=>pathname.endsWith('/'+file));
    return path?{...loaded,source:sources.get(path)}:loaded;
  }});
}

export async function executePublicWorld(world,native,budget,{recovery=false,pixelEvidence=false,targetLevels=1}={}) {
  const {createNativeV6Runtime,BrowserV6Agent,V6AgentService,defaultRecoveryPack,common,strategy}=native;
  let board=world.observe();
  const issued=[];
  const recovered=[];
  const familiesUsed={};
  const pixelReturns=[];
  let previousTrace=[];
  const collectPixelReturns=snapshot=>{
    const trace=snapshot.trace.map(event=>JSON.stringify(event));
    let overlap=Math.min(previousTrace.length,trace.length);
    while(overlap&&!trace.slice(0,overlap).every((event,index)=>event===previousTrace[previousTrace.length-overlap+index]))overlap--;
    for(const event of snapshot.trace.slice(overlap)){
      const {reason,matched,admitted,observation_ref}=event;
      if(typeof reason!=='string'||!(
        event.kind==='actual_outcome'&&(reason.startsWith('pixel_mechanism_')||reason.startsWith('conditional_crossing_'))
        ||event.kind==='before_guard'&&reason.startsWith('pixel_support_')))continue;
      pixelReturns.push({reason,matched:matched===undefined?admitted:matched,
        ...(observation_ref?{observation:observation_ref.split(':').slice(-6).join(':')}:{})});
    }
    previousTrace=trace;
  };
  const pack={...defaultRecoveryPack,solver:'sic'};
  const service=new V6AgentService(async recovery=>createNativeV6Runtime({common,strategy},{recovery}));
  const used=()=>issued.length+recovered.length;
  const canRecover=()=>used()+1<budget.actions;
  const recover=method=>{
    assert.ok(canRecover());
    const before=sha(board.frame);
    board=world[method]();
    recovered.push({method,at:issued.length,before,after:sha(board.frame)});
    return board;
  };
  const agent=new BrowserV6Agent({
    transport:{request:operation=>service.handle(operation),reset:()=>{},dispose:()=>{}},
    targetLevels,levelBudgets:Array.from({length:targetLevels},()=>budget),parallelWorkers:1,
    getObservation:()=>board, canDispatch:()=>true, onState:pixelEvidence?collectPixelReturns:()=>{},
    recoveryConfiguration:()=>pack,
    ...(recovery? {
      canUndoAction:()=>board.canUndo&&canRecover(),
      undoAction:async()=>recover('undo'),
      canResetLevel:canRecover,
      resetLevel:async()=>recover('reset'),
    }:{}),
    dispatch:async action=>{
      const plan=agent.snapshot.trace.findLast(event=>event.kind==='sic_native_plan');
      assert.ok(plan,'A gesture lacks native SIC authority');
      const before=sha(board.frame);
      const level=board.level;
      const started=performance.now();
      board=world.step(action.id,action.data);
      const executionMs=performance.now()-started;
      const {family,strategy}=plan;
      familiesUsed[family]=(familiesUsed[family]??0)+1;
      issued.push({id:action.id,data:action.data??null,before,after:sha(board.frame),phase:sha(board.frames),family,strategy,
        ...(targetLevels>1?{level,levelsCompleted:board.levelsCompleted}:{})});
      if(recovery&&used()===budget.actions)agent.pause();
      return {observation:board,executionMs};
    },
  });
  try {
    let previous;
    do {
      previous=board.levelsCompleted;
      await agent.run(budget.actions-used());
    } while(targetLevels>1&&board.levelsCompleted>previous&&board.levelsCompleted<targetLevels
      &&used()<budget.actions&&agent.snapshot.status==='paused');
    assert.ok(used()<=budget.actions);
    if (agent.snapshot.status==='error') throw Error(agent.snapshot.message);
    return {won:board.levelsCompleted===targetLevels,actions:issued.length,reason:agent.snapshot.reason,
      families:familiesUsed,trace:sha(recovery?[issued,recovered]:issued),issued,
      ...(targetLevels>1?{levelsCompleted:board.levelsCompleted}:{}),
      ...(pixelEvidence?{pixelReturns}:{}),
      ...(recovery?{operations:used(),recoveries:recovered}: {})};
  } finally {
    agent.dispose();
  }
}
