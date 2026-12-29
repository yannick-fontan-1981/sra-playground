import assert from 'node:assert/strict';
import test from 'node:test';
import {chooseAmong,debateCounts,ProjectedChoice} from '../../src/gsa/factors/forecast-debate.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const q=(estimate,n=8)=>({estimate,n,rate:.9,q:{path:['role']}});
const a={utility:3,command:{d:2},relation:'response'},b={...a,command:{d:3}};
const empty={scores:[.5,.5]};
const finish={opportunity:true,changed:true,scores:[.5,.81],hints:[0,.62]};
const trial=(x,y,terminal=empty,base=[.5,.5],plan=b)=>
  chooseAmong([a,plan],a,base,[x,y],terminal,debateCounts());
test('the learned comparison needs evidence for both current leaders',()=>{
  assert.equal(trial({},q(1)),undefined);
  assert.equal(trial(q(0),{}),undefined);
  assert.equal(trial(q(0),q(1,0)),undefined);
  assert.equal(trial(q(.5),q(.5)),undefined);
  assert.equal(trial(q(.2),q(.9)).at,1);
  assert.equal(trial(q(.2),q(.9),empty,[.45,.49]),undefined);
  assert.equal(trial(q(.2),q(.9),empty,[.5,.5],{...b,utility:1}),undefined);
});
test('a completion hint is considered before a prediction of novelty',()=>{
  const result=trial(q(1),q(0),finish);
  assert.equal(result.at,1);
  assert.equal(result.terminal,true);
  assert.equal(trial(q(0),q(1),{...finish,scores:[.71,.65]}),undefined);
  assert.equal(trial(q(0),q(1),finish,[.6,.5]),undefined);
});
test('a route retains control and a changed action does not receive the original forecast',()=>{
  const learner=new ProjectedChoice(),s=scan([[1,0,0],[0,0,0],[0,0,3]]);
  const planned={...a,route:[2]};
  assert.equal(learner.propose(s,planned,[a,b],5,()=>false,c=>c),undefined);
  assert.equal(learner.counts.considered,0);
  learner.pending.switched=true;
  learner.observe(s,b.command,s,false,false);
  assert.equal(learner.counts.interrupted,1);
  assert.equal(learner.counts.acted,0);
  assert.equal(learner.actions.counts.issued,0);
  assert.deepEqual(configuration('factoredprojectedchoicewithoutprojectedchoice'),configuration('factoredchoiceprior'));
});
