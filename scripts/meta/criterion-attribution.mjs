import {CriterionLab} from '../../src/gsa/criterion-lab.mjs';
import {controller} from '../../src/gsa/controller.mjs';
import {replay} from './method-controller.mjs';
import {path,runner} from './criteria.mjs';
import {save} from './principles.mjs';
import snapshot from '../../docs/meta/M46-checkpoint.json' with {type:'json'};
import M47 from '../../docs/meta/M47.json' with {type:'json'};
import assert from 'node:assert/strict';

let memory=snapshot.criteria;
const rows=[];
let gross=0,supported=0;
for(const t of M47.changes){
  // Reset the method memory as in M47 and carry the criterion journal across trials.
  const input={...snapshot,criteria:memory};
  const agent=controller(true,true,true,true,'investigate-criteria',undefined,input);
  assert.deepEqual(agent.methodCheckpoint(),input);
  const trace=await replay(agent,t,t.arms.revised.path.length);
  assert.deepEqual(path(trace),t.arms.revised.path);
  assert.deepEqual(trace.steps.map(s=>s.after),t.arms.revised.positions);
  const journal=agent.methodCheckpoint().criteria;
  const lab=new CriterionLab(journal);
  const last=trace.steps.at(-1);
  const review=last.principleReview.review;
  const before=lab.state();
  const audit=await lab.auditFailure(runner([{...t,source:t.fork}]));
  const delta=t.arms.direct.score.actions-trace.steps.length;
  gross+=delta;
  if(last.status==='local-response-supported'){
    assert.deepEqual(last.after,last.centre);
    assert.deepEqual(last.local.origin,trace.start);
    assert.equal(audit,undefined);
    supported+=delta;
  }else{
    assert.equal(review.change,'withdraw');
    assert.equal(audit.result,'unresolved');
    assert.equal(lab.decide(t.fork,t.facts).experiment,false);
    const scoped=controller(true,true,true,true,'investigate-criteria',undefined,{...snapshot,criteria:lab.checkpoint()});
    const check=await replay(scoped,t,t.arms.direct.path.length);
    assert.deepEqual(path(check),t.arms.direct.path);
  }
  memory=lab.checkpoint();
  assert.deepEqual(new CriterionLab(memory).state(),lab.state());
  rows.push({source:t.fork,path:path(trace),before,audit,delta});
}
const final={...snapshot,criteria:memory};
const agent=controller(true,true,true,true,'investigate-criteria',undefined,final);
assert.deepEqual(agent.methodCheckpoint(),final);
console.log({gross,supported,checks:rows.length,exceptions:new CriterionLab(memory).state().exceptions});
const restored=[];
for(const t of M47.changes){
  const fresh=controller(true,true,true,true,'investigate-criteria',undefined,final);
  const expected=t.arms.revised.score.correct?t.arms.revised:t.arms.direct;
  const trace=await replay(fresh,t,expected.path.length);
  assert.deepEqual(path(trace),expected.path);
  assert.deepEqual(trace.steps.map(s=>s.after),expected.positions);
  restored.push({source:t.fork,path:path(trace)});
}
save('M48',{gross,supported,rows,restored});
save('M48-checkpoint',final);
