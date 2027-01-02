import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arms,scenario,observe,open} from '../../scripts/unified/relational/reconsider-controls.mjs';
import {future,retention} from '../../scripts/unified/relational/reconsider-transfer.mjs';
import {trained} from '../../scripts/unified/relational/reading-controls.mjs';
import {families} from '../../scripts/unified/relational/measurement-school.mjs';
import {population} from '../../scripts/unified/relational/measurement-series.mjs';
import {feedback} from '../../scripts/unified/relational/measurement-plans.mjs';
import {quality} from '../../scripts/unified/relational/service-workshop.mjs';
import {bill} from '../../scripts/unified/relational/service-trials.mjs';
import {session} from '../../src/gsa/knowledge/common/service-session.mjs';
import {rethink} from '../../src/gsa/knowledge/common/resume-inquiry.mjs';
import {recover} from '../../src/gsa/knowledge/common/unselected-forecasts.mjs';
import {reuse} from '../../src/gsa/knowledge/common/evidence-preservation.mjs';

const {models}=trained(),tasks=population();
function run(i,arm=arms.projected,j=0){
  const t=tasks[i],name=families[j],q=rethink(open(arm,models,j,t));
  const a=q.start();bill(a.cost);
  if(!a.proposal)return {a};
  const value=feedback('informed',name,t,a.proposal),s=scenario(arm,t);
  const b=q.change(value,s.update);
  bill(b.cost);
  const d=b.proposal?q.receive(observe(s,name,b.proposal)):b;
  bill(d.cost);
  return {a,b,d,s,score:quality(d,s.truth)};
}

test('projection retains a real alternative only while the demanded distinction survives',()=>{
  const {a,b,d,s,score}=run(3);
  assert.equal(score,'solved');
  assert.equal(a.history.length,2);
  const u=b.trace.recovery;
  assert.equal(u.matched.formerChoice,false);
  assert.equal(a.history[u.matched.id].used,false);
  assert.equal(s.update.limits.people,6);
  assert.equal(b.proposal[b.choice.slot].frames[0].length,6);
  assert.equal(d.cost.spent.probes,10);
  assert.equal(d.terms.maintain.length,1);
  assert.deepEqual(d.terms,run(3,arms.checked).d.terms);
  assert.equal(run(3,arms.retained).score,'unresolved');
  assert.equal(run(3,arms.rigid).score,'unresolved');
  assert.equal(run(3,arms.withdrew).score,'unresolved');
  assert.equal(run(3,arms.withdrew).b.cost.spent.edges,b.cost.spent.edges);
});
test('the changed task may require no new experiment, and a proven absence is not permission',()=>{
  const x=run(2);
  assert.equal(x.b.proposal,undefined);
  assert.equal(x.d.cost.spent.probes,5);
  assert.equal(x.score,'solved');
  assert.equal(run(3,arms.unchanged).d.cost.spent.probes,5);
  assert.equal(run(6,arms.noLink).score,'unresolved');
  assert.equal(run(3,arms.noLink).score,'solved');
  assert.equal(run(6,arms.missing).score,'unresolved');
  assert.equal(run(3,arms.announced).b.proposal,undefined);
  assert.deepEqual(run(3,arms.announced).d.terms,tasks[3].memory);
});
test('replaying the forecasts on the new support and searching anew are real controls',()=>{
  for(const i of [2,3,6,10])for(let j=0;j<8;j++){
    const x=run(i,arms.projected,j);
    const y=run(i,arms.fresh,j),z=run(i,arms.checked,j);
    assert.equal(x.score,'solved');
    assert.deepEqual(x.d.terms,y.d.terms);
    assert.deepEqual(x.d.terms,z.d.terms);
    assert.deepEqual(x.d.plan,y.d.plan);
    assert.equal(x.d.cost.cuts,0);
    assert.equal(y.a.history.length,0);
  }
});
test('reordering hypotheses does not reorder the meanings of their predictions',()=>{
  const {a,b}=run(3);
  const request={history:a.history,prior:tasks[3].memory,memory:b.terms,demand:b.trace.demand,
    scope:0,limits:{links:true,people:6}};
  const before=session().call(c=>recover(request,c,{confirm:true}));
  const next={...request,memory:{...b.terms,maintain:b.terms.maintain.slice().reverse()},
    demand:b.trace.demand.slice().reverse()};
  const after=session().call(c=>recover(next,c,{confirm:true}));
  assert(before.proposal);
  assert.deepEqual(before.proposal,after.proposal);
  assert.deepEqual(after.trace.matched.forecast,before.trace.matched.forecast.slice().reverse());
  const falseRecord=structuredClone(request);
  for(const h of falseRecord.history)h.forecast=h.forecast.map(x=>!x);
  assert.equal(session().call(c=>recover(falseRecord,c,{confirm:true})).reason,'lost-effect');
});
test('once a valid arrangement is found, early termination can remove an apparent advantage',()=>{
  const u=run(3,arms.projection7),v=run(3,arms.rebuild7),w=run(3,arms.other7);
  assert.equal(v.score,'unresolved');
  assert.equal(v.d.reason,'capacity');
  assert.equal(u.score,'solved');
  assert.equal(w.score,'solved');
  assert.deepEqual(u.d.terms,w.d.terms);
  assert.equal(u.d.cost.spent.probes,12);
});
test('retained hypotheses exclude demand, strategy and settling bits',()=>{
  const {d,b}=run(3);
  const m=retention(tasks[3],{review:{result:d},changed:{result:b}});
  assert.deepEqual(Object.keys(m).sort(),['allocate','maintain']);
  for(const r of m.maintain)assert.deepEqual(Object.keys(r).sort(),['handover','identity','interval','strength']);
  for(const direction of [false,true]){
    const {sample,limits,truth}=future(tasks[3],arms.projected,direction);
    assert.equal(quality(reuse({memory:m,sample,limits}),truth),'solved');
  }
});
test('no opportunity to preview the second task or smuggle a future observation',()=>{
  const r=rethink(open(arms.projected,models,0,tasks[3]));
  assert.throws(()=>r.change(0,{}));
  const a=r.start();
  assert.throws(()=>r.start());
  assert.throws(()=>r.receive(0));
  const b=r.change(feedback('informed',families[0],tasks[3],a.proposal),scenario(arms.projected,tasks[3]).update);
  assert(b.proposal);
  assert.throws(()=>r.change(0,{}));
});
