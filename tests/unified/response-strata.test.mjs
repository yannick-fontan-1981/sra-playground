import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trialWindow} from '../../src/gsa/knowledge/common/operation-window.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';

const group=['t',1];
const branch=mode=>{
  const w=trialWindow(mode),cost=measure(initialEffort());
  function act(site,x,observed,op=1){
    const forecast=w.next(site,x,op,group,cost);
    const receipt=w.settle(site,x,op,group,observed,cost);
    assert.equal(receipt.prior,forecast.recent);
    return {forecast,receipt};
  }
  return {w,act,cost};
};

test('contradictory onset times restrict a general law to the observed input',()=>{
  const {w,act,cost}=branch('contrast');
  act(1,['a'],true);
  const {receipt,forecast}=act(1,['b'],false);
  assert.equal(forecast.expected,'effect');
  assert(receipt.refuted.includes('constant'));
  assert.equal(receipt.state,'unresolved');
  assert.equal(act(1,['b'],true).receipt.state,'delayed');
  const view=w.next(4,['b'],1,group,cost);
  assert.equal(view.expected,'quiet');
  assert(view.basis.some(t=>t.name==='input'));
  assert.equal(w.next(4,['a'],1,group,cost).expected,'effect');
  assert.equal(w.next(4,['c'],1,group,cost).expected,null);
  assert.equal(view.after.expected,'effect');
  assert(cost.report().spent.edges>0);
});

test('a stable component can explain a delayed effect across different words',()=>{
  const {w,act}=branch('contrast');
  act(0,['a','x'],true);
  act(0,['b','x'],false);act(0,['b','x'],true);
  act(0,['b','y'],false);act(0,['b','y'],true);
  act(0,['a','y'],true);
  const view=w.next(2,['b','z'],1,group);
  assert.equal(view.expected,'quiet');
  assert.deepEqual(view.basis,[{name:'part-0',n:2}]);
  assert.equal(w.next(2,['z','b'],1,group).expected,null);
});

test('borrowing a refusal needs a witnessed repetition and a local immediate effect',()=>{
  const {w,act}=branch('contrast');
  act(0,['x'],true);
  assert.equal(act(0,['y'],false).receipt.state,'unresolved');
  assert.equal(act(0,['y'],false).receipt.basis,'measured');
  assert.equal(act(1,['y'],false).receipt.state,'unresolved');
  w.interrupt();
  act(1,['x'],true);
  assert.equal(act(1,['z'],false).receipt.basis,'borrowed');
  assert(w.restriction(1)(['z'],1));
  assert(!w.restriction(1)(['z'],2));
  assert.equal(act(2,['z'],false).receipt.state,'unresolved');
  const other=act(2,['z'],true);
  assert.equal(other.receipt.reopened,1);
  assert.equal(w.restriction(1),undefined);
  assert(w.restriction(0)(['y'],1));
});

test('equal complexity and conflicting predictions yield an abstention',()=>{
  const {w,act}=branch('contrast');
  act(0,['x'],true);act(1,['y'],false);
  w.interrupt();
  const view=w.next(0,['y'],1,group);
  assert.equal(view.expected,null);
  assert(view.basis.length>1);
});

test('a change in status after one silence can be local, or globally ambiguous',()=>{
  for(const mode of ['pooled','contrast']){
    const {w,act}=branch(mode);
    act(0,['x'],false);act(0,['x'],false);
    act(1,['x'],false);act(1,['x'],true);
    act(0,['y'],true);
    assert.equal(w.next(0,['z'],1,group).after.expected,mode==='pooled'?null:'quiet');
    assert.equal(w.next(0,['z'],1,group).abbreviate,mode==='contrast');
  }
});

test('a forecast cannot spend through the account or insert an outcome',()=>{
  const {w,act}=branch('contrast');
  const cost=measure({...initialEffort(),edges:0});
  assert.equal(w.next(0,[0],1,group,cost),undefined);
  assert.equal(w.settle(0,[0],1,group,true,cost),undefined);
  assert.equal(act(0,[0],false).forecast.expected,null);
  const next=w.next(0,[0],1,group);
  assert.equal(next.seen,1);
  assert.deepEqual(next,w.next(0,[0],1,group));
  w.interrupt();
  assert.equal(w.next(0,[0],1,group).seen,0);
  assert.equal(w.next(0,[0],1,group).after.expected,null);
});