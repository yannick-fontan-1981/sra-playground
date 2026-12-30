import test from 'node:test';
import assert from 'node:assert/strict';
import {MaskInquiry,forecasts,accepts,conditionName} from '../../src/gsa/factors/mask-inquiry.mjs';
import {inspect,propose} from '../../scripts/unified/reveal-mask.mjs';

const state=(x,g)=>new Set([...(x?['supply']:[]),...(g?['cover']:[])]);
const c=d=>({d});
const on=state(true,true),off=state(true,false);
function example(){
  const m=new MaskInquiry();
  m.observe(state(false,true),c(1),on);
  m.observe(on,c(1),on);
  m.observe(on,c(3),on);
  m.observe(on,c(2),off);
  return m;
}
test('find a previous operation that changes a common condition but not the outcome being tracked',()=>{
  const m=example();
  const t=m.ask(on,[1,2,3]).strong;
  assert.equal(t.x,'supply');assert.equal(t.g,'cover');
  assert.deepEqual([t.a,t.b,t.c],[c(1),c(2),c(3)]);
  assert.deepEqual(forecasts(t,true,true),[true,true]);
  assert.deepEqual(forecasts(t,true,false),[true,false]);
  assert(accepts(m.history.slice(0,2),t));
  assert(!m.ask(on,[1,3]).strong);
  assert(!m.ask(on,[1,2,3],new Set([conditionName(t)])).strong);
  m.observe(off,c(1),off);
  assert(!m.ask(on,[1,2,3]).strong);
  m.observe(on,{d:'undo'},off);
  assert.equal(m.history.length,0);
});
test('the absence of a property may be the shared condition',()=>{
  const m=new MaskInquiry();
  m.observe(state(true,false),c(1),state(false,false));
  m.observe(state(false,false),c(1),state(false,false));
  m.observe(state(false,false),c(2),state(false,true));
  m.observe(state(false,false),c(3),state(false,false));
  const t=m.ask(state(false,false),[1,2,3]).strong;
  assert.equal(t.mask,false);assert.equal(t.u,false);
  assert.deepEqual(forecasts(t,false,true),[false,true]);
});
test('a failed preparation or missing observation cannot settle the consumer question',()=>{
  const visible={held:true,masked:true},exposed={held:true,masked:false},lost={held:false,masked:false};
  const history=(...states)=>({history:states.map(effect=>({effect,credited:false}))});
  const branches={a:history(visible),ba:history(exposed,lost),ca:history(visible,visible),
    bb:history(exposed,exposed),ab:history(visible,exposed)};
  const t=inspect({branches});
  assert(t.answered&&t.ordered&&t.opposite);
  assert(!inspect({branches:{...branches,ba:history(visible,lost)}}).answered);
  assert(!inspect({branches:{...branches,ba:history(exposed,null)}}).answered);
  assert(!inspect({branches:{...branches,bb:history(exposed,lost)}}).repeated);
  assert(!inspect({branches:{...branches,ab:history(visible,lost)}}).ordered);
});
test('a new level and a restoration interrupt the history',()=>{
  const frame=[0,1,1,0,1,1],data=frame.map((x,i)=>({view:[[0,0,0],[0,x,0],[0,0,0]],
    menu:[1,2,3],action:i===2?'undo':i%3+1,credit:i===3}));
  assert.deepEqual(propose(data,{perLevel:2}),[]);
});
