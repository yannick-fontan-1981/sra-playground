// Only recorded native runs on already opened populations. Compare the
// actual commands, credits and public observations before reporting
// changes of nomination, recovered credits, speed or cost.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {check,read,save,sum} from './harness.mjs';
import {verifyAdvice} from './model-comparison.mjs';
import {inspectPolicy,verifyEvent,contrast,replayRuns} from './field-qualification.mjs';
import {cohort} from './field-pilot.mjs';
import {edition} from './address-pilot.mjs';

const count=(items,f)=>items.filter(f).length;
function address({before,after}){
  const {trial:u}=before;
  const p=u?.derivation?.field?.project;
  const a=after.reply,r=a?.field;
  if(p){
    assert.equal(p.kind,'address');
    assert.equal(p.forecast.target,p.continuation[0]);
    assert.equal(p.goal,p.continuation.at(-1));
    assert(p.forecast.arrivals.length);
    assert(u.derivation.field.branches<=32);
    if(p.due){
      assert.equal(p.due.contact,p.forecast.target);
      assert.equal(p.due.goal,p.goal);
      assert.deepEqual(p.due.due,[p.forecast.target]);
      assert(p.continuation.length>1);
    }
    if(p.discharge){
      assert.deepEqual(p.discharge.open,[]);
      assert.equal(p.discharge.replanned,p.continuation.length);
      assert.equal(p.revalidated,p.continuation.length);
      assert.equal(p.discharge.goal,p.goal);
    }
    if(u.compared)assert.equal(p.continuation.length,u.field.cost);
    if(u.chosen)assert(!u.same&&u.eligible&&!u.busy);
    const decision=u.field,scope=decision?.boundary;
    if(scope){
      if(scope.confirmed){
        assert(p.observed>0);
        assert.equal(p.revalidated,p.continuation.length);
      }
      if(decision.reason==='supported-continuation'){
        assert(scope.confirmed&&!scope.advice?.protect);
        assert(!u.busy&&!u.sequence);
      }
      if(decision.reason==='test-arrival')assert(!p.observed&&scope.stay);
      if(decision.reason==='shared-region')assert(scope.shared&&!u.chosen);
      if(scope.advice?.protect)assert(!u.chosen);
    }
  }
  if(!r)return;
  assert(a.branches<=32&&r.branches<=a.branches);
  if(a.withdrawn)assert(!a.issued&&!a.credit);
  if(r.measured){
    const actual=u.actualField;
    assert.equal(actual.issued,a.issued);
    assert.equal(actual.forecast.kind,'address');
    const forecast=actual.forecast.reading;
    assert.equal(forecast.target,r.to);
    assert.equal(actual.command.d,6);
    if(r.displaced){
      assert(r.values.some(v=>v.arrival&&v.released&&v.pixels));
      assert(r.retained.length);
    }
    if(r.condition?.count!=null)assert(forecast.condition);
    if(r.paid){
      const {witness,fresh,...terms}=r.paid;
      assert.deepEqual(terms,p.due);
      assert(r.displaced&&forecast.target===terms.contact);
      if(terms.kind==='activation'){
        assert.equal(witness,'receiver-change');
        assert(forecast.condition.advances&&r.condition.changed===true&&!r.condition.invalid);
      }else{
        assert.equal(witness,'retained-mark');
        assert(fresh.length&&fresh.every(t=>forecast.trace.survives.includes(t)));
      }
    }
  }
  if(a.credit)assert(!r.measured);
}

function summary(run){
  const {records,manifest,arm,set,history}=run;
  assert.equal(manifest.policy,edition(arm,history));
  assert.equal(manifest.view,'native');
  assert.deepEqual(records.map(r=>r.code).sort(),cohort(set));
  for(const r of records){
    check(r);verifyAdvice(r.advice,r.steps.length,r.won);
    assert.equal(r.source,manifest.source);
    assert.equal(r.policy,manifest.policy);
    assert.equal(r.view,manifest.view);
    let last,first;
    for(const event of r.events){
      verifyEvent(r,event,address);
      const p=event.before.trial?.derivation?.field?.project;
      const application=p?.application,answer=event.after.reply;
      if(application){
        assert.equal(application.prediction,'arrival');
        assert.equal(application.target,p.forecast.target);
        assert.equal(p.observed,0);
        if(application.source){
          assert.equal(last.before.at,event.before.at-1);
          assert(last.after.reply.credit);
          assert.deepEqual(application.source,last.after.reply.field.retainedRelation);
        }
        if(application.scope==='analogous')
          assert.deepEqual(application.roles,application.source.roles);
        if(application.scope==='cold')assert(!application.source);
        if(event.before.trial.field?.reason==='test-analogy')assert.equal(application.scope,'analogous');
        const test=answer.field.application;
        assert.equal(test.scope,application.scope);
        if(test.status==='confirmed')
          assert(answer.field.displaced&&answer.field.to===application.target);
        if(test.status==='contradicted')assert(answer.field.denied);
        first=event;
      }
      if(answer?.field?.retainedRelation){
        const saved=answer.field.retainedRelation;
        assert(answer.credit&&p?.continuation.length===1);
        assert.equal(first.before.level,event.before.level);
        assert.equal(first.after.reply.field.application.status,'confirmed');
        assert.deepEqual(saved,{roles:first.before.trial.derivation.field.project.application.roles,
          effect:'arrival',completion:'credited'});
        assert.equal(event.before.trial.actualField.forecast.reading.target,p.goal);
      }
      if(p?.discharge){
        assert.equal(event.before.at,last.before.at+1);
        assert.equal(event.before.level,last.before.level);
        const {replanned,open,...evidence}=p.discharge;
        assert.deepEqual(evidence,last.after.reply.field.paid);
        assert.deepEqual(p.continuation,last.before.trial.derivation.field.project.continuation.slice(1));
      }
      last=event;
    }
  }
  const events=records.flatMap(r=>r.events);
  const offers=events.map(e=>e.before.trial).filter(t=>t?.derivation?.field?.project?.kind==='address');
  const responses=events.map(e=>e.after.reply).filter(t=>t?.field?.kind==='address');
  const reasons={};
  for(const t of offers){
    const key=t.field?.reason??'not-compared';
    reasons[key]=(reasons[key]??0)+1;
  }
  const steps=records.flatMap(r=>r.steps);
  const issued=count(responses,t=>t.issued);
  if(['passive','reference','fields','watch','paidwatch','borrowwatch'].includes(arm))assert(!issued);
  return {games:records.length,won:sum(records,t=>t.won),levels:sum(records,t=>t.levels),
    complete:count(records,t=>t.finished),gestures:steps.length,cpuUs:sum(records,t=>t.cpuUs),
    decisionMs:sum(records,t=>t.decisionAndReturnMs),undo:count(steps,t=>t.action==='undo'),
    reset:count(steps,t=>t.action==='reset'),offers:offers.length,receipts:responses.length,reasons,
    conditional:count(offers,t=>t.derivation.field.project.intent==='conditional'),
    aligned:count(offers,t=>t.same),eligible:count(offers,t=>t.eligible),
    chosen:count(offers,t=>t.chosen),issued,
    arrival:count(responses,t=>t.field.displaced),
    external:count(responses,t=>t.field.displaced&&!t.issued),
    measurements:count(responses,t=>t.field.condition?.changed!=null),
    reduced:count(responses,t=>t.field.condition?.contradicted?.length),
    revisedOnPeer:count(responses,t=>!t.issued&&t.field.condition?.contradicted?.length),
    withdrawn:count(responses,t=>t.withdrawn),credits:count(responses,t=>t.credit&&t.issued),
    branches:Math.max(0,...responses.map(t=>t.branches)),
    ...Object.fromEntries(['inferences','queries','checks','expansions','transitions'].map(k=>[k,sum(records,t=>t.advice[k])]))};
}

export function compare(runs){
  const set=runs[0].set;
  return runs.map(r=>{
    const {arm,history}=r;
    assert.equal(r.set,set);
    for(const key of ['source','fingerprint','node'])assert.equal(r.manifest[key],runs[0].manifest[key]);
    const find=t=>runs.find(q=>q.history===history&&q.arm===t);
    const changes=contrast(find('reference'),r);
    if(['passive','reference','watch','paidwatch','borrowwatch'].includes(arm))assert.deepEqual(changes,[]);
    if(arm==='borrowlocal')assert.deepEqual(contrast(find('borrow'),r),[]);
    if(arm==='borrowblocked')assert.deepEqual(contrast(find('paid'),r),[]);
    if(arm==='paidlocal')assert.deepEqual(contrast(find('paid'),r),[]);
    if(arm==='local')assert.deepEqual(contrast(find('renew'),r),[]);
    if(arm==='direct')assert.deepEqual(contrast(find('joint'),r),[]);
    return {arm,history,...summary(r),changes};
  });
}

export function collect(root,set,protocols){
  const runs=protocols.flatMap(([history,arms])=>arms.split(' ').map(arm=>
    inspectPolicy(root,set,arm,history,edition(arm,history))));
  return {set,protocols,runs,comparison:compare(runs)};
}

export function verify(input){
  const {set,protocols,runs,comparison}=read(input);
  assert.deepEqual(runs.map(r=>[r.set,r.history,r.arm]),
    protocols.flatMap(([h,a])=>a.split(' ').map(t=>[set,h,t])));
  assert.deepEqual(comparison,compare(runs));
  return runs;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,path,set,file,...pairs]=process.argv.slice(2);
  if(op==='build'){
    const protocols=pairs.map(t=>{
      const [history,...arms]=t.split(',');
      assert(arms.length&&new Set(arms).size===arms.length);
      assert(arms.includes('reference')&&(arms.includes('passive')||arms.includes('watch')||arms.includes('paidwatch')||arms.includes('borrowwatch')));
      return [history,arms.join(' ')];
    });
    const data=collect(path,set,protocols);
    save(file,data);
    for(const r of data.comparison)console.log(r.history,r.arm,r.won,r.gestures,r.offers,r.issued,
      r.changes.map(t=>t.code+'@'+t.at).join(','));
  }else{
    assert(['check','replay'].includes(op));
    const runs=verify(path);
    console.log(op==='check'?'Checked':await replayRuns(runs));
  }
}
