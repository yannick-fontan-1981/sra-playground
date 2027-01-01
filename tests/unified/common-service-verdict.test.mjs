import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/service-verdict.mjs';
const {report:r,items}=read(asset);
const get=name=>items.find(t=>t.arm===name&&t.origin.code==='DIM6').result;
const m=r.motion.model.DIM6;
test('identity, continuous occupation and instant delivery differ on one and the same source',()=>{
  const v=get('model');
  for(const [arm,k] of [['anonymous',0],['personal',135],['continuous',246],['resting',246],['without',246],['prior',294],['point',294],['direct',294]]){
    assert.deepEqual(get(arm).steps,v.steps.slice(0,k));
  }
  assert.equal(r.motion.personal.DIM6.refusals[0].result,'replaced');
  assert.equal(r.motion.anonymous.DIM6.refusals[0].result,'unknown');
  assert.equal(r.motion.continuous.DIM6.refusals[0].result,'gap');
  assert.deepEqual(r.differences.model,{});
  assert(r.audit.every(t=>t.direct&&t.stable));
});
test('the controller has a counterexample before the first affected choice, not after feedback',()=>{
  const [e]=m.observations;
  assert.deepEqual([e.at,e.site,e.occupied,e.measured],[247,13,[40],true]);
  const v=get('model').events[e.at-1].proof;
  assert(v.cost.calls.some(t=>t.used.includes('reasoning.deduction.contrapose')));
  assert.equal(v.command.d,3);
  assert.deepEqual(m.decisions.filter(t=>t.at>=278&&t.at<=283).map(t=>t.held),
    [true,false,true,true,true,true]);
  assert.deepEqual(m.decisions.find(t=>t.at===283).entries,[40]);
  assert.deepEqual(m.terms,{continuous:20,point:3});
});
test('a load can itself use a surface or a gate and occlusion must not count as confirmation',()=>{
  const xs=m.review.used.filter(t=>t.cargo);
  assert.equal(xs.length,6);
  assert.equal(xs.filter(t=>t.observed).length,5);
  assert.equal(xs.find(t=>!t.observed).at,233);
  assert.deepEqual(m.review.used.filter(t=>!t.observed).map(t=>t.at),[233,294]);
});
