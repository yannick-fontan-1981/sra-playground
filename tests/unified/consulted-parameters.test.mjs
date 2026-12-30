import test from 'node:test';
import assert from 'node:assert/strict';
import {consult,consultations,screen,interleave} from '../../src/gsa/factors/consulted-parameters.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {change} from '../../src/gsa/factors/shared-conditions.mjs';

const laws=[[0],[0,2]].map(remove=>({events:[
  {needs:[0],add:[1],remove:[0],stop:true},{needs:[0],add:[2],remove,stop:false}
]}));
const shifts=[{path:['events','0','needs','0'],value:1},{path:['events','1','add'],value:[]}];
const options=shifts.map(delta=>({delta,left:change(laws[0],delta),right:change(laws[1],delta)}));
test('the simulation marks only the parameters actually consulted',()=>{
  const t=consult('order',[0,2],laws[0]);
  assert.deepEqual(t.outcome,[1,2]);
  assert(t.used.has('["events","0","stop"]'));
  assert(!t.used.has('["events","1"]'));
  assert(!t.used.has('["events","1","remove"]'));
});
test('an early stop may hide the difference between later rules',()=>{
  const t=consultations('order',[0,2],laws,options);
  assert(!t.root.focus);assert(t.first[0].focus);assert(!t.first[1].focus);
  assert.equal(screen(t,0,1),'activated');
  assert.equal(screen(t,1,0),'activated');
  const outcomes=laws.map(h=>derive('order',[0,2],shifts.reduce((v,d)=>change(v,d),h)));
  assert.deepEqual(outcomes,[[2],[]]);
  assert.equal(t.calls,6);
});
test('unavailable, unused and conditionally visited arguments remain distinct',()=>{
  const entry=(a,b,comparable=true)=>({uses:[a,b],focus:true,comparable});
  const q=(root,x,y)=>screen({root,first:[x,y]},0,1);
  const o=entry(true,true);
  assert.equal(q(entry(false,false),o,o),'unread');
  assert.equal(q(o,entry(true,false),o),'inactive');
  assert.equal(q(o,o,entry(true,true,false)),'incomplete');
  assert.equal(q(entry(false,true),o,o),'dependent');
  assert.equal(q(o,o,o),'other');
});
test('tests never mutate their local hypotheses or assign a missing response',()=>{
  const state={edits:[{at:5,put:1}]},backup=structuredClone(state);
  assert.equal(consult('update',[0],state).outcome,undefined);
  assert.deepEqual(state,backup);
  assert.throws(()=>consultations('update',[0],[state,state],[]));
});
test('each option is scheduled at most once across two different priority lists',()=>{
  assert.deepEqual([...interleave([1,2,3,4],[2,3,5,4])],[1,2,3,5,4]);
  assert.deepEqual([...interleave([],[])],[]);
});
