// Replay archived commands. Intervene only on the isolated family's memory
// at fixed prefixes. No agent session, arbitration or new native ticket.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createPrismesBackend} from '../../../../src/runtime/prismes-backend.ts';
import {measureNativeObservation,publicFrameHash} from '../../../../src/logos-engine/v6-native-observer.ts';
import {createMeasureAndMatch} from '../../../../src/sic/measure-and-match.ts';
import {observeLinks,fieldState,portSignature,reading} from '../../../../src/sic/linked-displays.ts';
import {describeSample} from '../../../../src/sic/explain-linked-displays.ts';

const raw=readFileSync(new URL('../preuves/integration.json',import.meta.url));
const archive=JSON.parse(raw),scope=archive.events[0].observation.split(':epoch:')[0];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const load=game=>game.dispatch({type:'load',code:'PRSM'});
const click=(game,data)=>game.dispatch({type:'action',actionId:6,data});
async function observe(view,revision) {
  const packet={frame_rows:view.frame,frame_hash:await publicFrameHash(view.frame),level:view.level,
    levels_completed:view.levelsCompleted,available_action_refs:view.availableActionIds.map(n=>'ACTION'+n),
    state:view.state,palette:view.palette};
  return {packet,obs:await measureNativeObservation(packet,revision,scope)};
}

// Never infer a split from the number of distinct destinations alone.
function links(rows,m) {
  const scene=observeLinks(rows,m);
  if(!scene) return null;
  return m.ports.map(p=>scene.links.filter(l=>l.control===[p.x,p.y].join(',')).map(l=>l.source));
}
function relation(routes) {
  if(!routes || routes.length!==2 || routes.some(r=>r.length!==1)) return 'unknown';
  return routes[0][0]===routes[1][0]?'shared':'distinct';
}
function forecast(rows,{layout:m,trial:q},proof) {
  const before=links(rows,m),signature=portSignature(rows,m,q.control);
  const matches=m.ports.filter(p=>portSignature(rows,m,[p.x,p.y].join(','))===signature);
  const applies=relation(before)==='shared' && matches.length===1 && signature===proof?.signature;
  return {before,signature,source:q.source,control:q.control,known:q.known.map(f=>f.source),
    splitEvidence:applies?proof.after:null,
    // Score both fixed rules. The broad rule stays in the comparison after a failure.
    broad:applies,conditional:applies && !q.known.length};
}
function splitResult(prediction,rows,m) {
  const after=links(rows,m),state=relation(after);
  const split=relation(prediction.before)!=='shared'?'not-applicable':
    state==='unknown'?'unknown':state==='distinct'?'yes':'no';
  return {after,split};
}

async function proposal(family,current,remaining) {
  const {packet,obs}=current;
  const p=await family.propose(obs,packet.frame_rows,[],remaining);
  assert.equal(p.actions.length,1);
  const guard=await family.before(p,0,packet,obs);
  assert.ok(guard.admitted);
  return {p,guard};
}
async function result(family,current,p,next) {
  const {packet:{frame_rows:rows},obs}=current;
  const after=await observe(next,obs.revision+1);
  const check=await family.after(p,0,obs,after.obs,rows,next.frame,next.frames);
  await family.record(obs,after.obs,p.actions[0],rows,next.frame,p,0,next.frames);
  const outcome={...check.resolutionObservation,matched:check.matched,reason:check.reason,
    after:after.obs.observation_ref};
  return {after,outcome};
}

const game=createPrismesBackend(),family=createMeasureAndMatch();
let view=await load(game),current=await observe(view,1),spent=0;
const verified=[],measures=[],unchanged=[],deletedAgain=[],proofs=[];
let retained,fork;
async function cloneWith(role,remaining) {
  const clone=createMeasureAndMatch();
  clone.restore({...family.state(),...(role?{changedLink:role}:{})});
  return {clone,...await proposal(clone,current,remaining)};
}
// Two proposals on exactly the same pre-action view. Injecting a proof at
// each prefix models sustained retention, not the current deletion policy.
async function compareAtPrefix(remaining,original) {
  assert.equal(family.state().changedLink,undefined);
  const [without,withProof]=await Promise.all([cloneWith(null,remaining),cloneWith(retained,remaining)]);
  assert.deepEqual(without.p,original);
  assert.deepEqual(withProof.clone.state(),{...without.clone.state(),changedLink:retained});
  if(without.p.trial.control===withProof.p.trial.control) {
    assert.deepEqual(withProof.p,without.p);
    unchanged.push(current.obs.revision);
    return {same:withProof};
  }
  const {p,guard,clone}=withProof, prior=p.coherenceForecast.prior;
  assert.deepEqual(prior,retained);
  assert.deepEqual(p.steps[0].resolutionExplanation.primaryEvidence,[prior.after]);
  assert.deepEqual(p.trial.known,[]);
  assert.deepEqual(p.trial.alternatives,without.p.trial.alternatives.toReversed());
  assert.equal(new Set(p.trial.alternatives.map(x=>x.gain)).size,1);
  const prediction=forecast(view.frame,p,retained);
  assert.equal(prediction.conditional,true);
  // Check whether the most recent older witness alone would also suffice.
  const earlier=proofs.findLast(x=>x.after!==prior.after && x.signature===prior.signature);
  const older=await cloneWith(earlier,remaining);
  assert.deepEqual(older.p.coherenceForecast.prior,earlier);
  assert.deepEqual(older.p.actions,p.actions);

  // Reconstruct this backend from the already checked prefix only.
  const twin=createPrismesBackend();
  let copy=await load(twin);
  for(const data of verified) copy=await click(twin,data);
  assert.deepEqual(copy,view);
  const next=await click(twin,p.actions[0].data);
  const local=splitResult(prediction,next.frame,p.layout);
  const {outcome}=await result(clone,current,p,next);
  assert.equal(local.split,'yes');
  assert.deepEqual(fieldState(next.frame,p.layout),fieldState(view.frame,p.layout));
  assert.equal(outcome.status,'contradicted');
  assert.equal(outcome.value,null);
  assert.deepEqual(clone.state().local.facts,[]);
  assert.equal(next.levelsCompleted,view.levelsCompleted);
  const chosen=({p,guard})=>({control:p.trial.control,guard,source:p.trial.source,
    alternatives:p.trial.alternatives,recall:p.coherenceForecast.prior});
  return {next,report:{at:current.obs.revision,prefix:verified.length,observation:current.obs.observation_ref,
    without:chosen(without),with:chosen({p,guard}),olderWitnessAlsoSufficient:chosen(older),
    forecast:prediction,observed:{...local,measurement:outcome.status,value:outcome.value,
      frame:await publicFrameHash(next.frame),facts:clone.state().local.facts}}};
}

for(const e of archive.events) {
  const {obs}=current,n=obs.revision,rows=view.frame;
  const remaining=archive.limits.levelActionCaps[view.level-1]-spent;
  const {p}=await proposal(family,current,remaining);
  const {layout:m,trial:q}=p,cmd=p.actions[0];
  const prediction=q.kind==='measure'?forecast(rows,p,proofs.at(-1)):null;
  const comparison=retained && !fork ? await compareAtPrefix(remaining,p) : null;
  if(comparison?.report) fork=comparison;
  // Check the proposal before dispatching the archived action.
  assert.deepEqual([n,obs.observation_ref,p.kind,p.coherenceForecast,cmd.data.x,cmd.data.y],
    [e.revision,e.observation,e.family,e.forecast,...e.action]);
  assert.equal(e.ticket,scope+':native:'+n);
  const why=p.steps[0].resolutionExplanation;
  assert.deepEqual(why.choice.evidence,e.evidence);
  const [x,y]=e.action,next=await click(game,{x,y});
  const local=prediction?splitResult(prediction,next.frame,m):null;
  const {after,outcome}=await result(family,current,p,next);
  assert.deepEqual(outcome,e.outcome);
  if(comparison?.same) {
    // A one-time reinsertion may be erased again even though the proposal
    // and return were identical. Check that no other state changed.
    const {clone,p:held}=comparison.same;
    const repeated=await result(clone,current,held,next);
    assert.deepEqual(repeated.outcome,outcome);
    const {changedLink,...other}=clone.state();
    assert.deepEqual(other,family.state());
    if(changedLink) assert.deepEqual(changedLink,retained);
    else deletedAgain.push(n);
  }
  assert.deepEqual([after.obs.frame_hash,next.levelsCompleted,next.frames.length],[e.frame,e.completed,e.frames]);
  verified.push({x,y});
  if(prediction) {
    if(local.split==='yes') {
      const proof={signature:prediction.signature,before:obs.observation_ref,after:outcome.after};
      proofs.push(proof);
      if(!retained && outcome.status==='contradicted') retained=proof;
    }
    const sample=reading(next.frame,m);
    measures.push({n,beforeFrame:obs.frame_hash,afterFrame:after.obs.frame_hash,forecast:prediction,
      nativeRecall:e.forecast.prior?.after??null,primaryEvidence:why.primaryEvidence,
      revisionEvidence:why.revision?.observationRef??null,observed:{...local,
        indicators:[fieldState(rows,m),fieldState(next.frame,m)],sample:sample && hash(sample),
        measurement:outcome.status,value:outcome.value && describeSample(outcome.value,m.background)},
      saved:family.state().local.facts.map(f=>({source:f.source,from:f.returned,sample:hash(f.value)})),
      nativeRecallAfter:family.state().changedLink?.after??null});
  }
  if(fork && !fork.report.cost && local?.split==='yes') {
    const {stepIndex:withIndex,...withPublic}=fork.next;
    const {stepIndex:withoutIndex,...withoutPublic}=next;
    assert.deepEqual(withPublic,withoutPublic);
    assert.deepEqual([withIndex,withoutIndex],[fork.report.at,n]);
    fork.report.cost={until:'first unambiguous split',withProof:1,withoutProof:n-fork.report.at+1,
      sameBackendOutputExcept:'stepIndex',withIndex,withoutIndex,
      commonOutputSHA256:hash(JSON.stringify(withPublic))};
  }
  spent=next.level===view.level?spent+1:0;
  current=after; view=next;
}

// Ranks identify witnesses for the audit only.
const at=n=>measures.find(m=>m.n===n),ref=n=>archive.events[n-1].outcome.after;
assert.equal(verified.length,29);
assert.equal(view.state,'WIN');
assert.equal(at(13).nativeRecallAfter,ref(13));
assert.equal(at(17).nativeRecall,ref(13));
assert.equal(at(17).nativeRecallAfter,null);
assert.deepEqual(at(17).saved,[]);
for(const n of [13,17,25]) {
  const m=at(n);
  assert.equal(m.forecast.conditional,true);
  assert.equal(m.observed.split,'yes');
  assert.equal(m.observed.measurement,n===13?'confirmed':'contradicted');
  if(n!==13) {
    assert.deepEqual(m.observed.indicators[0],m.observed.indicators[1]);
    assert.deepEqual(m.saved,[]);
  }
}
assert.deepEqual([at(19).observed.value,at(20).observed.split,at(20).observed.measurement],
  ['diamond','no','contradicted']);
assert.deepEqual(at(20).saved,at(19).saved);
assert.deepEqual(at(21).primaryEvidence,[ref(19)]);
assert.equal(at(21).revisionEvidence,ref(20));
assert.equal(at(21).observed.split,'unknown');
assert.equal(at(21).observed.measurement,'confirmed');
assert.deepEqual(at(21).saved.map(f=>f.from),[ref(19),ref(21)]);
assert.equal(new Set(at(21).saved.map(f=>f.source)).size,2);
assert.equal(new Set(at(21).saved.map(f=>f.sample)).size,1);
assert.deepEqual(unchanged,[18,19,20,21,22,23]);
assert.deepEqual(deletedAgain,[18,20]);
assert.equal(fork.report.at,24);
assert.equal(fork.report.cost.withoutProof,2);
assert.equal(at(24).observed.split,'no');
assert.equal(at(24).observed.measurement,'contradicted');
assert.equal(at(24).observed.sample,at(25).observed.sample);
const score=rule=>Object.fromEntries(['yes','no','unknown'].map(verdict=>[verdict,
  measures.filter(m=>m.forecast[rule] && m.observed.split===verdict).map(m=>m.n)]));
const broad=score('broad'),conditional=score('conditional');
assert.deepEqual(conditional,{yes:[5,9,13,17,25],no:[],unknown:[]});
assert.deepEqual(broad,{...conditional,no:[20]});
console.log(JSON.stringify({archiveSHA256:hash(raw),archivedSource:archive.sha,
  sourceDigest:archive.sourceDigest,verifiedTickets:verified.length,
  historical:{broad,conditional,measures},fixedPrefix:{unchanged,deletedAgain,...fork.report}},null,2));
