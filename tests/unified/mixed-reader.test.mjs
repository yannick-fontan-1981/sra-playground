import assert from 'node:assert/strict';
import {test} from 'node:test';
import {orders,questions,review} from '../../scripts/unified/mixed-order.mjs';
import {assignments,forecast,train,language} from '../../src/gsa/factors/mixed-reader.mjs';
import {inputs} from '../../scripts/unified/anticipate-order.mjs';
import {testPath,assess} from '../../scripts/unified/mixed-transfer.mjs';
import {digest} from '../../scripts/unified/harness.mjs';

const view=x=>Array.from({length:8},(_,j)=>Array.from({length:8},(_,k)=>Number(j===3&&k===x)));
const act=(action,x=2,credit=false)=>({action,menu:[3,4,5,6],view:view(x),credit,...action===6&&{point:{x:2,y:3}}});
const item=(episode,moveFirst,both=false)=>({episode,moveFirst,both,current:[],experience:[]});
test('each available mixed pair can be tested even with adjacent pairs and a final credit',()=>{
  const seq=[act(3),act(6),act(5),act(4,3,true),act(5),act(3)];
  assert.deepEqual(questions(seq),[0,2,4]);
  seq[0].menu=[3,4];
  assert.deepEqual(questions(seq),[2,4]);
  const tasks=orders(seq.map((t,i)=>({...t,level:i<4?1:2})),[0,2,4]);
  assert.deepEqual(tasks.get(0).sequence,[1,0,2,3]);
  assert.deepEqual(tasks.get(2).sequence,[3,2]);
  assert.deepEqual(tasks.get(4).sequence,[5,4]);
  assert.throws(()=>orders([{action:3,level:1},{action:5,level:2}],[0]));
});
test('a prefix hashed before the reversed second action and the subsequent common suffix are checked',()=>{
  const steps=[4,5,3].map(action=>({action,level:1}));
  const row={steps,opening:'view'};
  const task=orders(steps,[0]).get(0),observation={levelsCompleted:0},after=digest(observation);
  const t={...task,level:1,won:false,reason:'complete',history:[{k:1,before:'view',observation,after,credit:false},
    {k:0,before:after,after,observation,credit:false},{k:2,before:after,after:'last'}]};
  const probe=()=>review(t,task,row,new Map());
  assert.equal(probe().matched,false);
  steps[1].after=after;
  assert(probe().matched&&probe().diverged);
  t.history[1].before='bad';assert.throws(probe);
});
test('exchanging the demonstration order is invisible to the question at its start',()=>{
  const a=inputs([act(6),act(4),act(3,4,true)])[0];
  const b=inputs([act(4),act(6,3),act(4,3,true)])[0];
  assert.deepEqual(a,b);
  assert.equal(assignments({d:4},{d:2}),undefined);
  assert.throws(()=>language(a.facts,'unknown'));
  assert.equal(a.facts.experience.some(k=>/\d/.test(k)),false);
});
test('one world or episode is one vote and a wholly interchangeable order splits its vote',()=>{
  const t=item(0,true),u=item(0,false),v=item(0,true,true);
  const prior=train([[t],[u,u,u,u]],'full');
  assert.equal(prior.p,.5);
  assert.equal(train([[v]],'full',{paid:true}).p,.5);
  const local=train([[t],[t]],'full',{minimum:1});
  assert.deepEqual(forecast(t,'full',prior,local),{frozen:.5,acquired:1,joint:2.5/3,count:2,neutral:.5});
  assert.equal(forecast(t,'full',undefined,local).joint,1);
  assert.equal(forecast(t,'full',prior).joint,.5);
  assert.throws(()=>train([[{}]],'full'));
});
test('new episodes admit previous choices only after credit and never leak the current control',()=>{
  const a=testPath([item(0,true),item(0,true),item(1,true),item(2,true)],{});
  const b=testPath([item(0,true),item(0,true),item(1,false,true),item(2,true)],{});
  assert.deepEqual(a.slice(0,3),b.slice(0,3));
  assert.equal(a[1].predictions.full.acquired,.5);
  assert.equal(b[2].predictions.full.acquired,1);
  assert.equal(b[3].predictions.full.acquired,.5);
  assert.equal(b[3].predictions.interventions.acquired,.75);
  assert.throws(()=>testPath([item(2,true),item(0,true)],{}));
});
test('pay equally for either valid choice, keep abstention apart from a successful decision',()=>{
  const s=assess([item(0,true),item(1,false),item(1,true,true)],()=>.5);
  assert.equal(s.credit,2);assert.equal(s.balanced,.5);assert.equal(s.brier,.25);
  assert.equal(s.undecided,2);assert.equal(s.correct,0);
});
