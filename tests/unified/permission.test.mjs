import test from 'node:test';
import assert from 'node:assert/strict';
import {Evidence} from '../../src/gsa/factors/evidence.mjs';
import {PassageEvidence,conditions,truth,expected,positionResponse} from '../../src/gsa/factors/permission.mjs';
import {observe,present} from '../../scripts/unified/teach-permission.mjs';

test('simultaneous judgements share a snapshot and repeated evidence cannot multiply its own weight',()=>{
  const e=new Evidence();
  const sample=()=>e.estimate('similar',.3);
  const f=sample();
  e.resolveTogether([true,true,true,false,undefined].map(truth=>({forecast:sample(),truth})),'one');
  assert.deepEqual(sample(),{key:'similar',prior:.3,yes:1,no:1,ref:'one',value:1.3/3});
  assert.throws(()=>e.resolve(f,false,'stale'));
  assert.throws(()=>e.estimate('similar',1.1));
  e.resolve(sample(),null,'unseen');
  assert.equal(sample().ref,'one');
});
test('the evidence of a surface is shared across moving bodies without silently counting a disappearance',()=>{
  const local=new PassageEvidence();
  const terrain={pattern:2**conditions.indexOf('irregular'),permit:true};
  const otherBody={...terrain,pattern:terrain.pattern|2**conditions.indexOf('frequent')};
  const s=local.forecast(terrain);
  local.resolve(s,false,'contact');
  assert.equal(expected(local.forecast(otherBody),true),false);
  const actor={i:7,signature:'origin'};
  assert.equal(truth(positionResponse(actor,{fixed:new Set(),pairs:[]},[5,3])),undefined);
  assert.equal(truth(positionResponse(actor,{fixed:new Set(['origin']),pairs:[]},[5,3])),false);
  const moved={old:actor,now:{p:[5,3]}};
  assert.equal(truth(positionResponse(actor,{fixed:new Set(),pairs:[moved]},[5,3])),true);
  assert.equal(truth(positionResponse(actor,{fixed:new Set(),pairs:[moved]},[5,4])),undefined);
});
test('unselected commands cannot train the next forecast and an episode cannot train its own start',()=>{
  const root={yes:5,no:8,belief:.4};
  const row=(i,episode,outcome)=>({i,episode,predictions:[{role:'r',actions:[
    {d:1,from:'teacher',outcome:'projected',permit:true,pattern:3},
    {d:4,from:'precedence',outcome,permit:true,pattern:3}]}]});
  const measure=t=>observe({records:[row(0,1,t),row(1,1,'stay'),row(2,2,'stay')]},
    {teacher:root,alternative:root,all:root}).model;
  const w=measure('stay'),z=measure('projected');
  assert.equal(w['0/r/4'].local,.4);
  assert.equal(w['1/r/4'].local,.7);
  assert.equal(w['1/r/4'].local,z['1/r/4'].local);
  assert.equal(w['2/r/4'].local,.4);
});
test('an oriented action is transformed in the same frame as its visible witnesses',()=>{
  const t=present(2);
  assert.deepEqual([1,2,3,4,5].map(t.d),[4,3,1,2,5]);
  assert.deepEqual(t.control({d:6,xy:[4,7],h:16}),{d:6,p:[16,8]});
});
