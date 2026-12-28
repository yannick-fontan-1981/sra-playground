import test from 'node:test';
import assert from 'node:assert/strict';
import {coupled,demands,recovery,cheaper} from '../../src/gsa/factors/collective-goals.mjs';
import {arrange} from '../../src/gsa/factors/allocation.mjs';
import {EquivalentInputs} from '../../src/gsa/factors/equivalent-inputs.mjs';
const op=(d,p)=>({p,command:{d}});
const a=op(1,[1,2,0,3]),b=op(2,[3,1,2,0]);

test('a common action preserves relative position until one member leaves the shared orbit',()=>{
  const proof=demands([[0],[1]],[[0],[2]],[b,a,b],[a,b]);
  assert.deepEqual(proof.requests,[[[0],[1]],[[3],[1]],[[3],[2]],[[0],[2]]]);
  assert.equal(proof.separations.length,1);
  assert(proof.intervals.some(t=>t.restored&&!t.sufficientWithout));
  assert(proof.exchanges.every(t=>!t.local));
  assert.equal(demands([[0],[1]],[[0],[2]],[a],[a]),undefined);
  assert.equal(coupled(1,0,[2],[0],[a,b],1).possible,null);
  assert(coupled(0,1,[2,1],[1,2],[a,b]).possible);
});
test('exchange of preparations can preserve a role without preserving each individual',()=>{
  const a=op(1,[1,0,2]),b=op(2,[0,2,1]);
  const q=demands([[0,1,2]],[[0,1,2]],[a,b],[a,b]);
  assert.deepEqual(q.exchanges,[{at:0,universal:false,local:true,sameIndividuals:false}]);
  const x=op(3,[1,0,2,3]),y=op(4,[0,1,3,2]);
  assert(demands([[0],[2]],[[1],[3]],[x,y],[x,y]).exchanges[0].universal);
});
test('compare direct continuation with undo and reset including their charge, authority and provenance',()=>{
  const q=op(1,[1,2,3,4,0]),current=[[2]],target=[[1]];
  const direct=arrange(current,[q],target,8);
  const prices=recovery(current,target,[q],direct,[{host:'undo',ref:'prev',state:[[4]]},
    {host:'reset',ref:'open',state:[[0]]}],8,arrange);
  const old={ref:'prev'},start={ref:'open'},menu={left:5,canReset:true,canUndo:true};
  assert.equal(prices.continue,4);
  assert.equal(cheaper(prices,menu,old,start).host,'reset');
  assert.equal(cheaper(prices,{...menu,canReset:false},old,start).host,'undo');
  assert.equal(cheaper(prices,menu,{},{}),undefined);
  assert.equal(cheaper({...prices,continue:2},menu,old,start),undefined);
  assert.equal(cheaper({...prices,continue:null},menu,old,start),undefined);
  assert.equal(cheaper(prices,{...menu,left:1},old,start),undefined);
});
test('one witnessed channel motivates a test of another and a later counterexample revises the comparison',()=>{
  const h=new EquivalentInputs();
  let t=h.project('ready',['press','tap']);
  t=h.watch(t,'press',true,'a');
  assert.equal(t.priority[0].channel,'tap');
  t=h.watch(t,'tap',true,'b');
  assert.equal(t.relation,'shared');
  assert.equal(h.project('missing',['press','tap']).relation,'untested');
  t=h.watch(t,'tap',false,'c');t=h.watch(t,'tap',false,'d');
  assert.equal(t.relation,'contrast');
  assert.equal(t.priority[0].channel,'press');
});

import {obligations,rememberCosts} from '../../src/gsa/factors/collective-goals.mjs';
import {backwardCosts} from '../../src/gsa/factors/inverse-images.mjs';
test('the price of isolating one occupant is invisible to the individual lower bound',()=>{
  const goal=[[0],[2]],opening=[[0],[1]],q=obligations([a,b],goal);
  assert.deepEqual(q.quote(opening),{solo:1,dual:3,bound:3});
  assert.equal(arrange(opening,[a,b],goal,2,undefined,30,1,undefined,q),undefined);
  assert.equal(arrange(opening,[a,b],goal,3,undefined,30,1,undefined,q).path.length,3);
  assert.equal(obligations([a],goal).quote(opening).bound,Infinity);
  const c=op(1,[1,0,3,2]);
  assert.equal(obligations([c],[[1,3]]).quote([[0,2]]).bound,1);
  assert.equal(obligations([op(2,[1,1,0])],[[1]]),undefined);
  assert.equal(backwardCosts([3],x=>x?[x-1]:[],2).complete,false);
});

test('only the relaxed transition system and its goals authorize reuse, never a shared display',()=>{
  const context={},goals=[[0],[2]];
  const first=rememberCosts(context,[a,b],goals);
  assert(!first.reused);
  const second=rememberCosts(context,[{...b,risk:3},a,a],goals);
  assert(second.reused);
  assert.equal(first.quote,second.quote);
  assert(!rememberCosts(context,[a,b],[[2],[0]]).reused);
  assert(!rememberCosts(context,[a],[[2],[0]]).reused);
  assert.equal(rememberCosts(context,[],goals),undefined);
});
