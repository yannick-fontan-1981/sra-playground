import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
const result=read('docs/unified/evidence/U903b-report.json.gz');
const {runs:r,tables:t,cases,pairs:p}=result;
test('every exposure is accounted for and raw tasks are not counted as new worlds',()=>{
  assert.equal(digest(result),'fdbf887c1d616b19658788ea2862f8736d1e3468e465fba37a2885d4f7a92ead');
  assert.deepEqual(cases,{lines:1680,inputs:12,applications:2,restoredInputs:40,
    arms:16,paths:26880,restored:60480});
  for(const s of Object.values(r)){
    assert.equal(s.metrics.cuts+s.next.cuts,0);
    assert(s.metrics.peak<=32&&s.next.peak<=32);
    assert.equal(s.outcomes.error??0,0);
    assert.equal(s.future.error??0,0);
    assert.equal(s.next.spent.probes,0);
  }
});
test('specialization has an effect even within an equal number of probes',()=>{
  const x=r.active.by.regular;
  assert.deepEqual(x.outcomes,{solved:1536});
  assert.equal(x.identified,960);
  assert.equal(x.future.solved,2496);
  assert.equal(x.selected['identity+present+immediate+live'],360);
  assert.equal(x.selected['identity+present+withdraw+exposure+live'],1152);
  for(const k of ['disabled','withdrawn','inherited','immediate']){
    const a=p[k].regular;
    assert.deepEqual(a.future,{gain:192,loss:0});
    assert.deepEqual(a.sameImmediate.future,{gain:96,loss:0});
    assert.equal(a.sameImmediate.cases,1344);
    assert.equal(a.changedFirst,288);
  }
  assert.deepEqual(p.permanent.regular.future,{gain:64,loss:0});
  const i=5*24+1;
  assert.deepEqual([t.active[i].plans[0].instrument,t.disabled[i].plans[0].instrument],[0,1]);
  assert.equal(t.active[i].plans.length,t.disabled[i].plans.length);
  assert.deepEqual(t.active[i].future,['solved','solved']);
  assert.deepEqual(t.disabled[i].future,['solved','unresolved']);
});
test('a tied total can hide both gains and losses',()=>{
  assert.deepEqual(p.trade.regular.immediate,{gain:128,loss:0});
  assert.deepEqual(p.trade.regular.future,{gain:128,loss:128});
  assert.deepEqual(p.skipExpiry.regular.future,{gain:192,loss:128});
  assert.equal(r.partial.by.regular.future.solved,2048);
  assert.equal(r.cold.by.regular.future.solved??0,0);
  for(const k of ['reverse','reordered','direct']){
    assert.equal(p[k].regular.changedFirst,0);
    assert.deepEqual(p[k].regular.future,{gain:0,loss:0});
  }
});
test('substitution helps but misdescribed permissions cause real losses',()=>{
  const a=t.active[67*24+1],b=t.disabled[67*24+1];
  assert.deepEqual(a.plans.map(v=>v.instrument),[2,0]);
  assert.deepEqual(b.plans.map(v=>v.instrument),[1]);
  assert.deepEqual(p.disabled.substitute.future,{gain:16,loss:0});
  assert.deepEqual(p.disabled.mismatch.immediate,{gain:0,loss:16});
  assert.deepEqual(p.disabled.mismatch.future,{gain:0,loss:16});
  assert.equal(r.active.by.mismatch.incorrectForecasts,48);
  assert.equal(r.active.by.missing.outcomes.unresolved,16);
  assert.equal(r.active.by.missing.consulted,0);
});
