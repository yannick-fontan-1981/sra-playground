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
  const path='src/sic/observed-actor-composition.ts';
  // A paired replay accepts a reference with a single, audited source difference.
  assert.equal(execFileSync('git',['diff','--name-only',reference,'--','src'],{encoding:'utf8'}).trim(),path);
  const source=execFileSync('git',['show',reference+':'+path]);
  registerHooks({load(url,context,next){
    const loaded=next(url,context);
    return new URL(url).pathname.endsWith('/'+path)?{...loaded,source}:loaded;
  }});
}

export async function executePublicWorld(world,native,budget) {
  const {createNativeV6Runtime,BrowserV6Agent,V6AgentService,defaultRecoveryPack,common,strategy}=native;
  let board=world.observe();
  const issued=[];
  const familiesUsed={};
  const pack={...defaultRecoveryPack,solver:'sic'};
  const service=new V6AgentService(async recovery=>createNativeV6Runtime({common,strategy},{recovery}));
  const agent=new BrowserV6Agent({
    transport:{request:operation=>service.handle(operation),reset:()=>{},dispose:()=>{}},
    targetLevels:1,levelBudgets:[budget],parallelWorkers:1,
    getObservation:()=>board, canDispatch:()=>true, onState:()=>{},
    recoveryConfiguration:()=>pack,
    dispatch:async action=>{
      const plan=agent.snapshot.trace.findLast(event=>event.kind==='sic_native_plan');
      assert.ok(plan,'A gesture lacks native SIC authority');
      const before=sha(board.frame);
      const started=performance.now();
      board=world.step(action.id,action.data);
      const executionMs=performance.now()-started;
      const {family,strategy}=plan;
      familiesUsed[family]=(familiesUsed[family]??0)+1;
      issued.push({id:action.id,data:action.data??null,before,after:sha(board.frame),phase:sha(board.frames),family,strategy});
      return {observation:board,executionMs};
    },
  });
  try {
    await agent.run(budget.actions);
    assert.ok(issued.length<=budget.actions);
    if (agent.snapshot.status==='error') throw Error(agent.snapshot.message);
    return {won:board.levelsCompleted===1,actions:issued.length,reason:agent.snapshot.reason,
      families:familiesUsed,trace:sha(issued),issued};
  } finally {
    agent.dispose();
  }
}
