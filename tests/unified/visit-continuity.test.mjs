import test from 'node:test';
import assert from 'node:assert/strict';
import {VisitContinuity} from '../../src/gsa/factors/visit-continuity.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const step=(i,condition='condition')=>({trialInference:{condition,command:{d:4},
  view:{actor:{p:[i,4]}},proof:{projected:[i+1,4],observations:18+i,remaining:6-i,agreement:true,learned:true}}});
const q={direct:5,first:7,later:7,reserve:2};
test('a second planner can confirm the movement without borrowing a plan',()=>{
  const m=new VisitContinuity();
  m.before([step(0)]);
  m.observe(4,false);
  const t=step(1);
  m.before([t]);
  assert.equal(t.trialInference.progress,1);
  assert.equal(m.prefer(t.trialInference,q,7),1);
  assert.equal(m.counts.carried,1);
  m.observe(4,false);
  const u=step(2);m.before([u]);
  assert.equal(u.trialInference.progress,2);
});
test('each continued step requires the same visible condition, action and both matching forecasts',()=>{
  for(const change of [
    t=>t.condition='new',t=>t.proof.observations--,t=>t.proof.observations++,
    t=>t.proof.learned=false,t=>t.proof.agreement=false,
    t=>t.proof.remaining++,t=>t.view.actor.p=[1,3]
  ]){
    const m=new VisitContinuity(),next=step(1);
    m.before([step(0)]);m.observe(4,false);
    change(next.trialInference);m.before([next]);
    assert.equal(m.prefer(next.trialInference,q,7),undefined);
    assert.equal(m.counts.confirmed,0);
  }
});
test('clear a stale intention on credit, interruption or absence of an unambiguous plan',()=>{
  for(const interrupt of [
    m=>m.observe(4,true),m=>m.observe(1,false),
    m=>{m.observe(4,false);m.reset()},
    m=>{m.observe(4,false);m.before([])},
    m=>{m.observe(4,false);m.before([step(1),step(1)])}
  ]){
    const m=new VisitContinuity(),next=step(1);
    m.before([step(0)]);interrupt(m);m.before([next]);
    assert.equal(next.trialInference.progress,undefined);
  }
});
test('a productive approach may yield to an informative step that preserves slack',()=>{
  const m=new VisitContinuity(),t=step(1).trialInference;t.progress=4;
  for(const o of [{direct:4},{first:6},{first:null},{later:null},{later:6},{reserve:0}])
    assert.equal(m.prefer(t,{...q,...o},7),undefined);
  assert.equal(m.prefer(t,q,7),4);
});
test('separate evidence of continuing the approach from evidence of moving interventions',()=>{
  for(const [name,guard,carry]of [['earlier',false,false],['guarded',true,false],
    ['lasting',false,true],['sustained',true,true]]){
    for(const suffix of ['arrival','visits']){
      const c=configuration('factored'+name+suffix);
      assert.equal(c.carryVisit,carry);
      assert.equal(c.guardCondition,guard);
    }
  }
});
