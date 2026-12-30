import assert from 'node:assert/strict';
import test from 'node:test';
import {constructPlan} from '../../src/gsa/factors/construct-plan.mjs';
import {outcomeRoles,invertAccess} from '../../src/gsa/factors/need-inversion.mjs';
import {requestPlan,demandCounts,afterDemand} from '../../src/gsa/factors/demand-policy.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {supportedPolicy} from '../../scripts/unified/graduate-register.mjs';
import {instance,development} from '../../scripts/unified/demand-scenes.mjs';
import {laboratory,runCase,verify} from '../../scripts/unified/demand-lab.mjs';

test('separate an obstruction from an obstacle which must be introduced',()=>{
  const clear=runCase('release',0,0,'active'),make=runCase('make',0,0,'active');
  assert.equal(clear.log.obligations.length,1);
  assert.equal(make.log.obligations.length,0);
  for(const c of [clear,make]){
    assert(c.solved);
    const [prediction]=c.log.links;
    assert(prediction.resume<prediction.diff.at);
    assert(prediction.diff.changes.some(([,x,y])=>x!==y));
    assert.equal(c.log.finish,'projected');
  }
  for(const k of ['preserve','irrelevant']){
    const r=runCase(k,0,0,'active');
    assert(r.solved);
    assert.equal(r.method,'established');
    assert(!r.steps.some(t=>t.select!=null));
  }
});
test('less information, less reach. A supplied vacancy alone restores this case',()=>{
  for(const arm of ['noInverse','noMeans']){
    const c=runCase('release',0,0,arm);
    assert(!c.solved);
    assert.equal(!!c.log.obligations,arm==='noMeans');
  }
  const hint=instance('release').assistance;
  assert.deepEqual(Object.keys(hint),['vacant']);
  assert.equal(hint.vacant.length,1);
  assert(runCase('release',0,0,'assisted').solved);
});
test('unrelated components add inspection work but no new action or placement',()=>{
  for(const kind of development){
    const a=runCase(kind,0,0,'active'),b=runCase(kind,0,100,'active');
    assert.deepEqual(a.steps,b.steps);
    assert.equal(a.meter.expanded,b.meter.expanded);
    assert.equal(a.log.modes,b.log.modes);
    assert(b.meter.work<=a.meter.work+600);
  }
  assert.equal(laboratory().hash,laboratory().hash);
});
test('neither a bounded search nor a missing guard proves impossibility',()=>{
  const {domain,state,remaining}=instance('release');
  for(const opt of [{limit:1},{relations:1},{limit:1,breadth:true}]){
    const r=constructPlan(domain,state,{remaining,...opt});
    assert.equal(r.log.finish,'budget');
    assert(!r.steps&&r.meter.cut);
    assert(r.meter.expanded<=r.meter.limit);
    assert(r.meter.work<=r.meter.relations);
  }
  assert(!constructPlan(domain,state,{remaining:3}).steps);
  assert.throws(()=>constructPlan(domain,state,{remaining:-1}));
  const ambiguous={...domain,groups:[...domain.groups,domain.groups[state.mode]]};
  assert.equal(outcomeRoles(ambiguous),undefined);
  const meter={work:0,relations:1000};
  assert.equal(invertAccess(domain,state,outcomeRoles(domain),meter).needs.length,1);
});
test('passive does not intervene, forgetting only fires at the planned return',()=>{
  const {domain:d,state,remaining}=instance('release');
  const prior=structuredClone(state),ctx={state},stats=demandCounts();
  const passive=requestPlan(d,ctx,remaining,{needPassive:true},stats);
  assert(!ctx.pending);
  assert(verify(d,state,passive.steps,remaining));
  const active=requestPlan(d,ctx,remaining,{},stats);
  assert.equal(stats.resumed,0);
  ctx.steps=active.steps;
  const at=ctx.pending[0].resume;
  for(let k=1;k<at;k++)afterDemand(ctx,stats,true);
  assert(ctx.steps);
  afterDemand(ctx,stats,true);
  assert.equal(ctx.steps,undefined);
  assert.equal(stats.forgotten,1);
  assert.deepEqual(state,prior);
});
test('isolated editions retain reference configuration and permit a full withdrawal',()=>{
  const base=configuration('factoredcreditagreement');
  assert(!base.needDrive);
  assert.deepEqual(configuration('factoredneedplan'),{...base,needDrive:true});
  assert.deepEqual(configuration('factoredneedplanwithoutneeddrive'),base);
  for(const suffix of ['plan','passive','noinverse','nomeans','forget','breadth','low','high','trace'])
    assert(supportedPolicy('counted-factoredneed'+suffix));
});
