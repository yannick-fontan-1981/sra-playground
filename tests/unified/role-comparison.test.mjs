import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveTie,rankHints} from '../../src/gsa/factors/role-comparison.mjs';

const t=(intent,x,fixed=.7,terminal)=>({fixed,terminal,order:{group:'address',intent,x,count:6,q:{probability:.5+intent}}});
test('live evidence may resolve a tie but cannot erase an initial preference or a terminal contrast',()=>{
  const u=t(-.13,1),v=t(.18,2);
  assert.ok(resolveTie(u,v,.05)>0);
  assert.equal(resolveTie(u,t(.18,2,.71),0),undefined);
  assert.equal(resolveTie(u,t(.18,2,.7,.55),0),undefined);
  assert.equal(resolveTie(u,v,.25),undefined);
  assert.equal(resolveTie(u,t(-.01,2),0,true),undefined);
  assert.equal(resolveTie(u,t(.18,1),0),undefined);
  assert.equal(resolveTie(u,{...v,order:{...v.order,group:'activation'}},0),undefined);
  assert.equal(resolveTie(t(-.1,1),t(.04,2),0),undefined);
  assert.ok(resolveTie(t(-.1,1),t(.04,2),0,true)>0);
});
test('the archived comparator never ranks an inferior primary response first to resolve a tie',()=>{
  const a=rankHints([.5,.6,.6],[.9,.2,.3].map(value=>({value,intent:value})),{scores:[.5,.8,.6]});
  assert.equal(a.localTies.indexOf(Math.max(...a.localTies)),2);
  assert.equal(a.finishThenLocal.indexOf(Math.max(...a.finishThenLocal)),1);
});