import assert from 'node:assert/strict';
import test from 'node:test';
import {schedule,reserveQuestions} from '../../src/gsa/factors/question-order.mjs';
import {instance,examine,optimum} from '../../scripts/unified/question-costs.mjs';
import {measure} from '../../scripts/unified/question-preservation.mjs';
import {run} from '../../scripts/unified/question-order-lab.mjs';
const path=n=>new Map(Array.from({length:n},(_,x)=>[x,
  [x-1,x+1].filter(v=>v>=0&&v<n).map(v=>({to:v,action:v-x}))]));
const questions=xs=>xs.map((from,name)=>({name,from}));
test('travelling farther on the first step can preserve time for one more experiment',()=>{
  const graph=path(9),items=questions([2,5,6,7]);
  const basic=schedule(graph,3,items,7,{depth:1});
  const cover=schedule(graph,3,items,7);
  assert.equal(basic.first.name,0);
  assert.equal(cover.first.name,1);
  assert.equal(cover.scheduled,3);
  assert.equal(cover.elapsed,7);
  const inclusive=reserveQuestions(graph,3,items,7);
  assert.equal(inclusive.scheduled,2);
  assert.ok(inclusive.sequence.some(t=>t.name===0));
  assert.ok(inclusive.sequence.some(t=>t.name===1));
});
test('two approaches to one referent give only one question',()=>{
  const graph=path(5);
  const items=questions([0,3]);
  items.push({name:0,from:4});
  const plan=schedule(graph,4,items,6);
  assert.equal(plan.scheduled,2);assert.equal(plan.elapsed,3);
  assert.equal(schedule(graph,3,items,1,{required:[2]}),undefined);
  assert.equal(schedule(graph,0,items,1,{required:[1]}),undefined);
  assert.equal(schedule(graph,0,items,2,{limit:1}).cut,false);
});
test('the coverage certificate is independently checked with a primitive search',()=>{
  for(const name of ['path','tree','arcs'])for(let seed=0;seed<10;seed++){
    const t=instance(seed+312,name,6,11);
    const m=measure(t);
    assert.equal(m.prior,examine(t,1).solved);
    assert.equal(m.ideal,optimum(t));
    assert.equal(m.protected,m.constrained);
    assert.ok(m.protected>=m.prior);
  }
});
test('recomputing paths must not count all forecast costs as physical actions',()=>{
  const result=run({layout:0,signal:'ambiguous'},'tour');
  assert.equal(result.won,1);
  assert.ok(result.cost<=30&&result.projected>result.cost);
  assert.equal(result.distinct,result.rejected+result.won);
});

import {configuration} from '../../src/gsa/factors/agent.mjs';
test('deferred comparison preserves the initial path to a distinct landmark',()=>{
  const clear=run({layout:1,shape:2},'late');
  assert.equal(clear.won,1);
  assert.equal(clear.asked,0);
  const tied=run({layout:0,signal:'ambiguous'},'late');
  assert.equal(tied.won,1);assert.ok(tied.opened>0);
  assert.deepEqual(configuration('factoreddeferredquestionswithoutdeferredquestions'),
    configuration('factoredcontactexperiments'));
});
