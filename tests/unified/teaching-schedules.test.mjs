import test from 'node:test';
import assert from 'node:assert/strict';
import {auditSchedules} from '../../scripts/unified/transfer-schedules.mjs';
import {scheduleEvidence} from '../../scripts/unified/success-schedules.mjs';

test('complete orders survive exact enumeration over settings, clocks and revoked obligations',()=>{
  assert.deepEqual(auditSchedules(),{samples:144,feasible:144,ties:37,different:115,revoked:16,limited:144});
});
test('metered simulated orders from one prefix yield two actual level credits with every intermediate reading',()=>{
  const p=scheduleEvidence();
  const [good,other]=p.physical;
  const [pair,late]=good.orders;
  assert(pair.complete&&pair.supported&&pair.compared);
  assert.deepEqual(pair.paths.map(t=>t.cost),[51,51]);
  assert(pair.paths.every(t=>t.intermediate&&t.revised&&t.accurate&&t.credit));
  assert(!late.complete&&!late.compared&&late.paths[0].accurate);
  assert.equal(other.orders.length,5);
  assert(other.orders.every(q=>!q.supported&&q.paths.every(t=>!t.credit&&t.difference>=0)));
  const paired=p.views.filter(t=>t.code===good.code);
  assert.equal(paired.filter(t=>t.comparisons).length,3);
  assert(p.views.every(t=>t.finished));
});

import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
test('independent controlled rehearsal and closed-loop rollout agree on every action and every subsequent public state',()=>{
  const tag=evidence+'U213m-paired.json',p=read(tag),runs=read(tag+'.gz');
  assert.equal(digest(runs),p.chain);
  const changes=p.results.filter(t=>!t.same);
  assert.equal(changes.length,3);
  for(const t of changes){
    assert.deepEqual(t.steps,[342,336]);
    assert.deepEqual(t.won,[t.levels,t.levels]);
  }
  const observed=read(evidence+'U213k-repairs.json.gz').find(t=>t.code===changes[0].code);
  const pair=observed.trials.find(q=>q.attempts.length===2&&q.attempts.every(t=>t.credit));
  const current=runs.find(t=>t.row.code===observed.code&&t.row.view==='native'&&t.row.policy===p.policies[1]);
  const {row,decisions}=current;
  assert.equal(digest(decisions),row.audit);assert.equal(row.hash,current.proof.hash);
  const trial=pair.attempts.find(v=>v.steps.every((w,i)=>row.steps[pair.i+i].action===w.action));
  assert(trial);
  assert.equal(trial.before,row.steps[pair.i-1].after);
  assert(trial.steps.every((w,i)=>w.after===row.steps[pair.i+i].after));
  assert.equal(row.steps.filter(t=>t.level===pair.level).length,56);
  const checks=decisions.flatMap(t=>t.modelReceipt?.accord?.consumption?.order??[]);
  assert.equal(checks.length,trial.predicted-1);
  assert.equal(checks.filter(t=>t.deferred).length,4);
  assert.equal(checks.at(-1).recovered,4);
  assert(checks.every(t=>t.command&&t.setting&&t.supply&&(t.agreed||t.deferred)));
  const reranked=decisions.flatMap(t=>t.modeling?.question?.calculation?.resumed??[]);
  assert.equal(reranked.length,30);
  assert.equal(reranked.filter(t=>t.selected).length,10);
});

import {orderEffect} from '../../scripts/unified/success-order-interaction.mjs';
test('reacquisition and indirect transformations reduce cost jointly without changing credits',()=>{
  const p=orderEffect();
  assert.deepEqual(p,read(evidence+'U213p-contrast.json'));
  assert.deepEqual(p.perGame[0].actions,[342,342,342,336]);
  assert.deepEqual(p.perGame[0].interaction,{levels:0,games:0,actions:-6});
  assert.equal(p.jointWins,0);
});
