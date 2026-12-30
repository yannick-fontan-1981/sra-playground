import test from 'node:test';
import assert from 'node:assert/strict';
import {ExperimentMemory,finishQuestion,commitmentCounts} from '../../src/gsa/factors/experiment-memory.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {studentPolicy} from '../../scripts/unified/teaching-removals.mjs';

test('persist an untested receiver only through a verified approach to the same visible contents',()=>{
  const actor={p:[3,1],fragments:[],ink:[]},t={p:[4,1],code:'mark',ink:[4],copies:1};
  const m={cells:[actor,t],at:([x,y])=>y===1&&x===4?t:y===1&&x===3?actor:undefined};
  const view={m,actor,ref:{}},questions=new Map([[4,true]]);
  const expected={description:'4,1|mark',steps:2,direction:4,effects:{predictions:['remote']},early:.44};
  const seen=new Set(),refused=new Set(),c=commitmentCounts(),tracker={entered:seen,classes:new Map(),revealed:new Set()};
  const decide=(menu=questions,known=[],loss=false)=>finishQuestion(expected,known,view,menu,tracker,seen,refused,
    {read:(q,field)=>({site:loss&&field==='loss'?1:.1})},c);
  assert.equal(decide().effects.completion,true);
  assert.equal(decide().effects.admitted,false);
  assert.equal(decide(new Map()),undefined);
  assert.equal(decide(questions,[],true),undefined);
  assert.equal(decide(questions,[{description:expected.description,steps:1}]),undefined);
  t.code='other';assert.equal(decide(),undefined);
  t.code='mark';refused.add('3,1>4,1|mark');assert.equal(decide(),undefined);
  refused.clear();seen.add(expected.description);assert.equal(decide(),undefined);
  assert.equal(c.hazard,1);assert.equal(c.excluded,1);assert.equal(c.expired,1);
  assert.equal(c.previouslyEntered,1);
});
test('an offer can be repeated until its command is actually executed',()=>{
  const m=new ExperimentMemory();
  const q={best:{description:'d',steps:1},first:2,effects:{completion:true,predictions:['remote']}};
  assert(m.admit('x',q));m.observe(false,q,'move');
  assert(m.admit('x',q));m.observe(true,q,'move');
  assert.equal(m.counts.overturned,1);
  assert.equal(m.admit('x',q),undefined);
  assert(m.admit('y',q));assert(m.admit('x',{...q,first:1}));
  m.boundary();assert(m.admit('x',q));
});
test('the tested options are separate from teacher removal and do not alter the reference',()=>{
  for(const tag of ['preservecontact','preservedestination','preservearrival','preserveactivation']){
    const key='factored'+tag;
    assert.equal(studentPolicy(key),key);
    assert(configuration(key).rememberExperiment);
  }
  assert(!configuration('factoredchoiceprior').rememberExperiment);
});
