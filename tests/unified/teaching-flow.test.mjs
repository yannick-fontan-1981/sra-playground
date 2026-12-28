import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {certify} from '../../scripts/unified/teaching-cycle.mjs';
import {flow} from '../../scripts/unified/teaching-flow.mjs';
import {evaluate,series} from '../../scripts/unified/success-paired.mjs';
test('simulate motion, compare public returns and keep missing final positions open',()=>{
  for(const c of ['AS66','GRAV']){
    const s=certify(c,flow());
    assert.equal(s.consultations,s.decisions);
    assert.equal(s.tests.refuted,0);
    const {events}=read(evidence+'U211c/decisions/'+c+'.json.gz');
    assert(events.every(t=>t.assessment.pending.every(k=>k==='settled-pattern'&&t.observation.credit)));
    const controls=events.flatMap(t=>t.assessment.retained.filter(k=>k.startsWith('control/')));
    assert.equal(controls.length,s.forks);
    assert.equal(events.flatMap(t=>t.proposal.choices).filter(t=>t.unsafe).length,c==='AS66'?14:0);
  }
});
test('reducing one interruption has a measurable effect independent of the final score',()=>{
  const paired=read(evidence+'U211p-paired.json.gz'),r=read(evidence+'U211p-paired.json');
  assert.deepEqual(evaluate(paired,r.policies,series.U211p[2]),r);
  for(const q of paired){
    assert(q.decisions.every(d=>d.modelReceipt.inference.ok));
    assert.equal(q.proof.state,'WIN');
  }
  const check=r.results.find(t=>t.code==='GRAV'&&t.view==='native');
  assert.deepEqual(check.active.gaps.filter(t=>t.changed).map(t=>[t.before,t.possible]),[[3,1],[5,2]]);
  const native=paired.filter(t=>t.row.code==='GRAV'&&t.row.view==='native');
  const before=native.find(t=>!t.decisions[32].modeling.question.inference.protection);
  const after=native.find(t=>t.decisions[32].modeling.question.inference.protection);
  const action=x=>x.row.steps.slice(32).map(t=>t.action);
  assert.deepEqual(before.row.steps.slice(0,32),after.row.steps.slice(0,32));
  const proof=after.decisions[32].modeling.question.inference.protection;
  assert.deepEqual(proof.original,action(before));
  for(const t of proof.tested)assert.deepEqual(t.commands,action(after));
});
