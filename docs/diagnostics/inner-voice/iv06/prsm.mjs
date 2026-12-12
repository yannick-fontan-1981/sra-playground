import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createPrismesBackend} from '../../../../src/runtime/prismes-backend.ts';
import {createNativeV6Runtime} from '../../../../src/logos-engine/v6-native-runtime.ts';
import {BrowserV6Agent} from '../../../../src/runtime/v6-agent.ts';
import {V6AgentService} from '../../../../src/runtime/v6-agent-service.ts';
import {defaultRecoveryPack} from '../../../../src/sic/active-recovery.ts';
import {ChoiceRationaleRecorder} from '../../../../scripts/sic-choice-rationale-audit.mjs';
import {createMeasureAndMatch,measurementId} from '../../../../src/sic/measure-and-match.ts';
import {ordinaryPresentation} from '../../../../src/sic/decision-reading.ts';
import {resultClauses} from '../../../../src/sic/resolution-language-en.ts';
import {registerHooks} from 'node:module';
import {join} from 'node:path';
import {arm,predict,resolve,training} from './prsm-policy.mjs';

// IV-03's native single-session audit. Restrict the hook to the adapter's
// control import. The native solver and IV-05 witnesses are unchanged.
const modes=['base','observe','full','proofRemoved','positiveRemoved','negativeRemoved','restore','mute','rollback'];
const dir=process.argv[3];
assert.ok(modes.includes(arm)&&dir);
await mkdir(dir,{recursive:true});
const mode=arm==='rollback'?'base':['base','observe','mute'].includes(arm)?arm:'initial';
process.argv[4]=mode==='observe'?'observe':'induce';
const adapter=new URL('../iv05/prsm-adapter.mjs',import.meta.url);
const hook=registerHooks({resolve(spec,context,next){
  if(spec==='./control.mjs' && context.parentURL===adapter.href)
    return {url:new URL('./prsm-policy.mjs',import.meta.url).href,shortCircuit:true};
  return next(spec,context);
}});
const {observer,projection,options}=await import(adapter.href);
hook.deregister();
let forecast,forecastMs=0;
const tested=[];

const path='../../../../reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/';
const [common,strategy]=await Promise.all([path+'laya_proto/common_frontier_policy.drm.json',
  path+'morphology_policy/strategy.drm'].map(async p=>
    JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'))));
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const normalize=(x,id)=>JSON.parse(JSON.stringify(x).replaceAll(id,'session'));
const caps=Array(6).fill(600);
const lab=mode==='base'?null:observer(mode);
let family, budget, observation, execution, board, monitoring=0, probes=0;
const service=new V6AgentService(async recovery=>{
  const runtime=await createNativeV6Runtime({common,strategy},{recovery});
  family=runtime.families.find(f=>f.id===measurementId);
  assert.ok(family);
  if(lab) {
    const propose=family.propose.bind(family), record=family.record.bind(family);
    family.propose=(...args)=>{
      budget=args[3]; observation=args[0]; execution=args[4];
      const t=performance.now();
      forecast=predict(family.state(),observation,args[1],budget);
      forecastMs+=performance.now()-t;
      return propose(...args);
    };
    family.record=async (...args)=>{
      const [b,a,,first,second,p]=args;
      const existing=structuredClone(family.state().changedLink);
      const result=await record(...args);
      const start=performance.now(), ordinary=structuredClone(family.state());
      const event=result.events.find(e=>e.kind==='sic_coherence_result');
      assert.equal(event.before,b.observation_ref);
      const branch=resolve(forecast,p,second,event.status);
      tested.push({forecast,branch,choice:{kind:p.trial.kind,source:p.trial.source,control:p.trial.control}});
      const value=event.status==='confirmed'?ordinary.local.facts.find(f=>f.source===event.source).value:null;
      lab.record({b,a,first,second,ordinary,existing,status:event.status,value,put:role=>{
        const copy=structuredClone(ordinary);
        if(role) copy.changedLink=role;
        else delete copy.changedLink;
        family.restore(copy);
      }});
      assert.deepEqual(family.state().local,ordinary.local);
      if(mode==='observe') assert.deepEqual(family.state(),ordinary);
      monitoring+=performance.now()-start;
      return result;
    };
  }
  return runtime;
});
const audit=new ChoiceRationaleRecorder({code:'PRSM'}); audit.write=()=>{};
const backend=createPrismesBackend(), trajectory=[],costs=[];
board=await backend.dispatch({type:'load',code:'PRSM'});
const agent=new BrowserV6Agent({
  transport:{request:op=>service.handle(op),reset(){},dispose(){}},parallelWorkers:1,
  targetLevels:caps.length,actionsPerLevel:caps[0],
  recoveryConfiguration:()=>({...defaultRecoveryPack,solver:'sic'}),
  getObservation:()=>board,canDispatch:()=>true,onState:s=>audit.onState(s),
  onAcquired(s){audit.onState(s);const d=audit.drafts.get(s.sequence);delete d.availableDecision;delete d.acquiredState;},
  dispatch:async action=>{
    const snap=agent.snapshot, draft=audit.prepared(snap,action,board), p=snap.proposal;
    assert.equal(p.kind,measurementId);assert.equal(p.actions.length,1);
    assert.deepEqual(draft.decision.resolutionEvidence.choice.facts,p.coherenceForecast);
    if(lab) {
      let twin;
      if(p.coherenceForecast.prior) {
        // Independent comparison at this family's entrance. Never dispatch the twin.
        const t=performance.now(), copy=structuredClone(family.state()), removed=copy.changedLink;
        delete copy.changedLink;
        const other=createMeasureAndMatch(); other.restore(copy);
        const o=observation; assert.equal(o.observation_ref,p.binding.observation_ref);
        const alt=await other.propose(o,board.frame,[],budget,execution);
        assert.ok(alt && other.before(alt,0,{},o).admitted);
        twin={removed,context:alt.binding.frame_hash,alternatives:options(alt.trial),budget,command:alt.trial.control};
        probes+=performance.now()-t;
      }
      const t=performance.now();
      lab.prepare(p,board.frame,snap.sessionId,twin);
      monitoring+=performance.now()-t;
    }
    const before=digest(board.frame), start=performance.now();
    board=await backend.dispatch({type:'action',actionId:action.id,data:action.data});
    const executionMs=performance.now()-start;
    audit.executed(draft,board);
    trajectory.push({before,command:[action.data.x,action.data.y],after:digest(board.frame),
      frames:digest(board.frames),credits:board.levelsCompleted});
    return {observation:board,executionMs};
  }});
try {
  const start=performance.now();
  for(const cap of caps) {
    const n=trajectory.length;
    await agent.run(cap);
    costs.push(trajectory.length-n);
    assert.equal(board.levelsCompleted,costs.length,agent.snapshot.message);
  }
  const elapsed=performance.now()-start;
  assert.equal(board.state,'WIN');
  const history=audit.history.within(agent.snapshot.sessionId).flatMap(l=>l.timeline);
  assert.equal(history.length,trajectory.length);
  const lines=history.map((step,i)=>{
    const draft=audit.drafts.get(i+1), c=draft.receipt.nativeCheck;
    const knownEvidence=new Set([...draft.knownEvidence,c.observationRef]);
    const checkText=(field,clause,legacy)=>{
      const admitted=ordinaryPresentation({field,clause,legacy,knownEvidence,choice:step.choice,
        palette:draft.before.palette,gameCode:'PRSM',
        returnedRef:field==='result'?step.reasoning?.evidenceRef:undefined,
        projectedPaths:field==='expectation'?step.projectedPaths:undefined},step.reading);
      assert.deepEqual(admitted,{status:'prewritten',text:legacy.trim()});
    };
    checkText('reason',step.reasoning?.why,step.rationale);
    checkText('expectation',step.reasoning?.expected,step.expected);
    const outcomes=resultClauses(step);
    for(const clause of outcomes.length?outcomes:[undefined])checkText('result',clause,step.result);
    assert.equal(c.family,measurementId);
    if(lab) assert.equal(c.observationRef,lab.rows[i].after);
    return [step.rationale,step.expected,step.result,c.reason,c.matched,c.boardFingerprint];
  });
  const full=lab?projection(lab.rows,history):[];
  if(lab)for(const r of full.filter(r=>r.link)){
    const prior=projection(lab.rows,history,r.n-1)[r.link.from-1];
    assert.equal(prior.fields.usedAt.status,'missing');
  }
  if(mode==='mute')for(const r of full){
    r.post=null;
    r.pre={why:r.pre.why,check:r.pre.check};
    r.phase=null;
    r.alsoBefore=null;
    r.revision=null;
    for(const key of ['question','answer','revision','usedAt'])r.fields[key]={status:'missing',text:null};
  }
  const out=normalize({mode:arm,training,tested,actions:trajectory.length,credits:board.levelsCompleted,costs,
    trace:digest(trajectory),summary:digest(lines),trajectory,rows:full},agent.snapshot.sessionId);
  const time={elapsed,monitoring,probes,forecastMs};
  console.log(mode,JSON.stringify({...time,costs,trace:out.trace,links:lab?.links.map(x=>[x.from,x.to,x.grade])}));
  await writeFile(join(dir,arm+'.json'),JSON.stringify({out,time}));
} finally {agent.dispose();}
