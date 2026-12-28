import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Readability,readModel,updateModel} from '../../src/gsa/factors/readability.mjs';
import {supportedPolicy} from '../../scripts/unified/graduate-register.mjs';
import {aggregateOnly} from '../../scripts/unified/graduate-test.mjs';
import trial from '../../docs/meta/M98.json' with {type:'json'};

test('instrument learning and both withdrawals are independent of other editions',()=>{
  assert(supportedPolicy('counted-factoredreadability'));
  const cfg=configuration('factoredreadability');
  assert(cfg.readability&&cfg.selfAudit&&cfg.accessChanges);
  assert.deepEqual(configuration('factoredreadabilitywithoutreadability'),configuration('factoredselfaudit'));
  assert.deepEqual(configuration('factoredreadabilitywithoutselfaudit'),configuration('factoredaccesschanges'));
  assert.deepEqual(configuration('factoredreadabilitywithoutaccesscontrast'),configuration('factoredrivalgoals'));
});

test('risk is scored before update, every trial occurs at a strictly later time',()=>{
  const a=updateModel(undefined,false,0);
  assert.deepEqual(a.loss,Array(5).fill(.25));
  const b=updateModel(a,true,1);
  assert.ok(b.loss[3]<b.loss[2]);
  assert.equal(a.last,false);
  assert.throws(()=>updateModel(a,true,0));
  assert.throws(()=>updateModel(b,undefined,3));
  assert.notEqual(readModel(a,1).alternatives.at(-1),readModel(a,2).alternatives.at(-1));
});

test('the chosen clock follows the time of the inquiry including trials of a different instrument',()=>{
  let state;
  for(const t of [0,1,3,4,5,7,9,11])state=updateModel(state,!!(t%2),t);
  const forecast=readModel(state,12);
  assert.equal(forecast.method,'phase');
  assert(forecast.probability<.5);
  assert(readModel(state,13).probability>.5);
  const a=new Readability(),p={key:'x',feature:'x',recipient:'a'};
  a.updateCoverage(p,undefined,'b',false,true);
  assert.equal(a.coverage.get('x').readings.size,0);
  assert.equal(a.readability.observed,0);
  a.updateCoverage(p,undefined,'a',false,false);
  assert.equal(a.readability.silent,1);
  assert.equal(a.reliability.size,0);
  const record={learning:{readability:{...a.readability,raw:'private'}}};
  assert.equal(aggregateOnly([record,record],2).readability.silent,2);
  assert(!JSON.stringify(aggregateOnly([record,record],2)).includes('private'));
});

test('enumeration includes gains and regressions, with unchanged totals under outcome reversal',()=>{
  for(const {totals} of trial.exhaustive){
    for(const t of Object.values(totals))assert.equal(t.better+t.worse+t.equal,256);
    assert.equal(totals.adaptive.measured,1536);
    assert(totals.readability.better&&totals.readability.worse);
  }
  assert.deepEqual(trial.exhaustive[0].totals,trial.exhaustive[1].totals);
});
