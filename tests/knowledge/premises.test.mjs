import test from 'node:test';
import assert from 'node:assert/strict';
import {compilePremises,rules} from '../../src/gsa/knowledge/premises.mjs';
import {reviewNeeds} from '../../src/gsa/knowledge/scope.mjs';
import {inventory,loadRules,facts} from '../../scripts/knowledge/scale.mjs';
import {perturb,project} from '../../scripts/knowledge/revision.mjs';
import {inspect} from '../../scripts/knowledge/returns.mjs';

test('validate dependencies and expose review and premise indexes',()=>{
  const c=compilePremises();
  assert.equal(c.reviews('support')[0].effect,'forecast');
  assert.deepEqual(c.consumers('occupied').map(x=>x.effect),['stationary','advances','distinct']);
  assert.equal(c.producers('forecast').length,2);
  for(const needs of [['watch'],['hidden'],['fixed','!fixed'],['!response']])
    assert.throws(()=>compilePremises([{...rules[0],needs},...rules.slice(1)]));
  assert.throws(()=>compilePremises([...rules,rules[0]]));
  assert.throws(()=>compilePremises([{...rules[0],extra:'untrusted'}]));
  assert.throws(()=>c.binding().record('sensor',{score:true}));
});

test('withdraw one source, preserve independent support, local conflict and restoration',()=>{
  const c=compilePremises(),a=c.binding(),b=c.binding();
  a.record('initial',facts);
  a.record('second',{occupied:true});
  assert.equal(a.withdraw('second',['stationary'])[0].reopened,false);
  a.record('rival',{occupied:false});
  assert.equal(a.ask('watch').status,'contested');
  assert.equal(a.ask('arrival').status,'found');
  assert.equal(a.withdraw('rival',['watch'])[0].after,'found');
  assert.equal(a.withdraw('initial',['watch'])[0].reopened,true);
  assert.equal(b.ask('stationary').status,'missing');
  assert.equal(b.ask('advances').status,'missing');
  assert.equal(a.ask('watch',0).status,'budget');
});

test('a forecast and its value as an experiment are different questions',()=>{
  const c=compilePremises();
  for(const occupied of [true,false])for(const predict of [true,false]){
    const b=c.binding();
    b.record('sensor',{...facts,occupied,predict});
    assert.equal(b.ask('watch').status==='found',predict);
    assert.equal(b.ask('compare').status==='found',predict&&occupied);
    assert.equal(b.ask('forecast').proof.id,occupied?'method.hold':'method.free');
  }
  const x=perturb();
  assert.equal(x.defer.watch,'defer');
  assert.equal(x.initial.stationary,'maintain');
  assert.equal(x.hidden.stationary,'insufficient');
  assert.equal(x.moved.stationary,'establish');
  assert.equal(x.moved.arrival,'maintain');
  assert.equal(x.moved.watch,'maintain');
  assert.equal(x.lostControl.watch,'insufficient');
  assert.deepEqual(x.expired,{});
  assert.throws(()=>reviewNeeds(c.binding(),[{goal:'watch',from:3,until:2}],0));
});

test('historical inventory is kept separate from synthetic scaling',()=>{
  const x=inventory();
  assert.deepEqual([x.pairs,x.historic,x.formulas,x.methods,x.combinations,x.contracts],[226,207,22,16,125,204]);
  const rows=loadRules(100,'late');
  assert.deepEqual(['world','reasoning','mobilization'].map(f=>rows.filter(r=>r.family===f).length),[400,300,200]);
});

test('100x load, order, budget, and hard failure when the shared guard is unknown',()=>{
  for(const mode of ['separate','competing','late']){
    const c=compilePremises(loadRules(100,mode)),b=c.binding();
    b.record('measured',facts);
    const indexed=b.ask('compare'),plain=b.ask('compare',32,false);
    assert.equal(indexed.status,'found');
    assert.equal(indexed.skipped,mode==='separate'?0:891);
    assert(indexed.branches+indexed.checks<=32);
    assert.equal(plain.status,mode==='separate'?'found':'budget');
    assert.deepEqual(indexed.proof,b.ask('compare',2000,false).proof);
  }
  const b=compilePremises(loadRules(100,'competing')).binding();
  const {fixed,...partial}=facts;
  b.record('partial',partial);
  assert.equal(b.ask('compare').status,'budget');
  b.record('known',{fixed:true});
  assert.equal(b.ask('compare').status,'found');
});

test('same eight public returns with 900 rules under a 32-operation query budget',()=>{
  const c=compilePremises(loadRules(100,'late'));
  const rows=inspect((...args)=>project(...args,c)).flatMap(run=>run.rows);
  assert.equal(rows.length,8);
  assert(rows.every(t=>t.alternative&&t.expected));
  assert.equal(Math.max(...rows.map(t=>t.diagnostics.spent)),23);
  assert.equal(rows.filter(t=>t.diagnostics.methods.includes('method.hold')).length,2);
});

import {continuation} from '../../src/gsa/knowledge/continuation.mjs';
import {census} from '../../scripts/knowledge/continuation.mjs';

test('same access, different conditions, no cross-time union of observations',()=>{
  const x=census();
  assert.deepEqual([x.states,x.ready,x.accessAloneFalsePositives,x.disagreements],[128,27,37,0]);
  const b=continuation.binding(4);
  b.record('terms',{payment:true,bearing:true,clearance:true});
  b.record('before',{accessible:true,funded:true,supported:true});
  b.record('plan',{pending:true,sensitive:true,observe:true,predict:true});
  assert.equal(b.ask('review').status,'found');
  assert.equal(b.ask('preview').status,'missing');
  assert.throws(()=>b.record('later',{space:true},5));
  assert.throws(()=>reviewNeeds(b,[{goal:'ready',from:4,until:5}],5));
  b.record('scan',{space:true},4);
  assert.equal(b.ask('preview').status,'found');
  const changes=b.withdraw('scan',['ready','stable','affordable','preview','review']);
  assert.deepEqual(changes.filter(x=>x.reopened).map(x=>x.goal),['ready','preview']);
  b.record('blocked',{space:false});
  assert.equal(b.ask('ready').status,'incompatible');
});
