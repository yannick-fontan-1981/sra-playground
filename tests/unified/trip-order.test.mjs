import test from 'node:test';
import assert from 'node:assert/strict';
import {SurveyGraph,preferVisit,orderCounts} from '../../src/gsa/factors/trip-order.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

function setup(budget=3,hook=false){
  const graph=new SurveyGraph([0,0],budget);
  graph.remember([0,0],4,[1,0],0);
  graph.remember([1,0],4,[2,0],0);
  graph.remember([0,0],2,[0,1],0);
  graph.remember([0,1],2,[0,2],7);
  graph.remember([0,1],1,[0,0],0);
  if(hook)graph.remember([2,0],3,[0,2],7);
  const reveal={command:{d:2},discovery:{from:[0,0]},route:[2,2],utility:5};
  const actor={source:[0,0]};
  const trialInference={proof:{remaining:2,agreement:true,learned:true},
    site:[2,0],view:{actor,m:{hit:()=>actor,at:p=>({source:p})}}};
  const visit={command:{d:4},trialInference,inference:{},utility:4};
  return {graph,visit,reveal,pair:[reveal,visit],counts:orderCounts()};
}
test('price an observation at the first useful stop and independently bound the directed return',()=>{
  const {graph}=setup(3,true);
  const t=graph.compare('2,0',4,[2,2,4,4]);
  assert.equal(t.direct,2);
  assert.equal(t.expense,2);
  assert.equal(t.later,null);
  assert.equal(t.first,4);
  assert.equal(t.onward,1);
  assert.ok(t.both&&t.postpones&&t.risk);
});
test('prefer both reachable observations over a lost opportunity, with an explicit reserve',()=>{
  const {graph,pair,visit,counts}=setup(3,true);
  assert.equal(preferVisit(pair,graph,counts,false),visit);
  assert.equal(visit.inference.order.reserve,1);
  assert.equal(visit.inference.order.utilityDifference,1);
  assert.equal(counts.proposed,1);
});
test('a safe first step can still lead to an unaffordable information trip',()=>{
  const {graph,pair,visit,counts}=setup(4);
  assert.equal(preferVisit(pair,graph,counts,false),undefined);
  assert.equal(preferVisit(pair,graph,counts,true),visit);
  assert.equal(visit.inference.order.first,4);
  graph.remember([0,2],3,[2,0],0);
  assert.equal(preferVisit(pair,graph,counts,true),undefined);
});
test('protect live supply, ambiguous effects, forced omissions and an unsupported goal',()=>{
  for(const change of [
    t=>t.reveal.discovery.via=1,
    t=>t.graph.truncated=true,
    t=>t.graph.remember([0,0],4,[3,0],0),
    t=>t.visit.trialInference.proof.learned=undefined,
    t=>t.visit.trialInference.proof.remaining=5,
    t=>t.visit.trialInference.view.m.hit=()=>undefined,
    t=>t.reveal.command.d=4,
    t=>t.graph.remember([0,0],2,[0,1],2),
    t=>t.pair.push(t.visit),
  ]){
    const record=setup();change(record);
    assert.equal(preferVisit(record.pair,record.graph,record.counts,true),undefined);
  }
});
test('a strict step and the first informative prefix have independent controls',()=>{
  assert.deepEqual(['choiceprior','recalledarrival','affordablearrival','orderedarrival','orderedvisits'].map(s=>{
    const c=configuration('factored'+s);
    return [c.hideArrival,c.tripOrder,c.compareOrder].map(Number).join('');
  }),['000','100','110','111','011']);
});
test('equal immediate evidence can favour the shorter confirmed approach even when both still fit',()=>{
  const {graph,visit,pair,counts}=setup(8);
  graph.remember([0,2],1,[0,1],0);
  assert.equal(preferVisit(pair,graph,counts,true),undefined);
  assert.equal(preferVisit(pair,graph,counts,true,true),visit);
  assert.equal(visit.inference.order.earlier,true);
  visit.trialInference.proof.remaining=3;
  assert.equal(preferVisit(pair,graph,counts,true,true),undefined);
  visit.trialInference.proof.remaining=2;
  graph.remember([0,0],2,[0,1],2);
  assert.equal(preferVisit(pair,graph,counts,true,true),undefined);
  assert.equal(configuration('factoredearliervisits').contrastProgress,true);
  assert.equal(configuration('factoredorderedvisits').contrastProgress,false);
});
