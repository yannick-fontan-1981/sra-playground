import test from 'node:test';
import assert from 'node:assert/strict';
import {effectId,Transformations} from '../../src/gsa/factors/substitution.mjs';
import {form} from '../../src/gsa/factors/orbits.mjs';
import {interferenceCounts,contactEffect,inspectProtection,predictInterference} from '../../src/gsa/factors/interference.mjs';
import {displaySlot} from '../../src/gsa/factors/condition-witness.mjs';
import {SurveyGraph,preferVisit,orderCounts} from '../../src/gsa/factors/trip-order.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
const figure=color=>({p:[7,8],scale:1,bbox:[7,7,8,8],a:2,b:2,mass:3,tokens:[color,color,color,-1]});
const display=figure(2),scene={figures:[display],objects:[]};
const actor={p:[0,0],source:[0,0]},m={stride:1,hit:()=>actor,at:p=>({source:p})};
function fixture(){
  const graph=new SurveyGraph([0,0],4);
  graph.remember([0,0],4,[1,0],0);
  graph.remember([0,0],2,[0,1],0);
  graph.remember([1,0],2,[1,1],0);
  graph.remember([0,1],4,[1,1],0);
  graph.remember([0,1],2,[0,2],5);
  const probe={command:{d:2},discovery:{from:[0,0]},route:[2,2],utility:8};
  const counts=interferenceCounts(),order=orderCounts();
  const visit={command:{d:4},inference:{},utility:6,study:{interference:counts}};
  const task=visit.trialInference={command:visit.command,
    protect:{slot:displaySlot(display),value:form(display)},view:{actor,m},site:[1,1],
    proof:{projected:[1,0],agreement:true,learned:true,remaining:2}};
  const item={mark:{structure:'abstract'},ref:4,p:[0,2],locations:[[0,2],[0,1]],support:5};
  const group={center:[0,0],sign:[1,1],rate:1,timed:[item]},groups=[group];
  const laws=new Transformations(),id=effectId('contact/remote',item.mark.structure);
  laws.add(id,display,figure(3),2);
  const guard=predictInterference(groups,laws,scene,counts);
  const decide=()=>preferVisit([probe,visit],graph,order,false,false,guard);
  return {groups,task,visit,group,item,probe,counts,graph,order,guard,laws,id,decide};
}
test('a timed effect can break the distance tie without revealing another goal or plan',()=>{
  const {visit,task,decide,counts,order,probe,graph}=fixture();
  assert.equal(preferVisit([probe,visit],graph,order,false,false),undefined);
  assert.equal(decide(),visit);
  assert.equal(task.proof.order.direct,task.proof.order.first);
  assert.equal(task.proof.order.interference.last,2);
  assert.equal(counts.predicted,1);
  assert.equal(counts.proposed,1);
  inspectProtection(counts,task,scene,4,false,true);
  assert.equal(counts.maintained,1);
});
test('no warning for a stale position, a conflict, a mismatched frame, or missing evidence',()=>{
  for(const change of [
    t=>t.item.locations.reverse(),
    t=>t.group.timed.push({...t.item}),
    t=>t.group.timed.push({...t.item,locations:[[0,2],[1,0]]}),
    t=>t.group.sign=[-1,1],
    t=>t.groups.push({...t.group}),
    t=>t.task.proof.projected=[1,1],
    t=>t.graph.truncated=true,
    t=>t.task.proof.agreement=false,
    t=>t.task.proof.learned=false,
    t=>t.task.protect.value='different',
    t=>t.task.protect.slot='other slot',
    t=>t.laws.memory.clear(),
    t=>t.laws.memory.get(t.id).rejected=1,
    t=>t.laws.add(t.id,display,display,3),
    t=>t.probe.discovery.via=1,
    t=>t.graph.remember([0,0],2,[0,1],1),
    t=>t.graph.budget=1,
  ]){
    const t=fixture();change(t);
    assert.equal(t.decide(),undefined,String(change));
    assert.equal(t.counts.proposed,0);
  }
});
test('a contact is only a risk for the evaluated property if all known effects modify it',()=>{
  const t=fixture();
  const first=contactEffect(t.laws,t.item.mark,display);
  assert.ok(first.changes);
  t.laws.add(t.id,display,figure(4),5);
  assert.ok(contactEffect(t.laws,t.item.mark,display).changes);
  t.laws.add(t.id,display,display,6);
  assert.equal(contactEffect(t.laws,t.item.mark,display).changes,false);
});
test('separate interruption, missing measurement and contradictory observation from credit',()=>{
  const {task,decide,counts}=fixture();
  decide();
  inspectProtection(counts,task,scene,2,false,true);
  inspectProtection(counts,task,undefined,4,true,true);
  inspectProtection(counts,task,{figures:[],objects:[]},4,false,true);
  inspectProtection(counts,task,{figures:[figure(3)],objects:[]},4,false,true);
  assert.equal(counts.maintained,0);
  assert.equal(counts.issued,3);assert.equal(counts.rewarded,1);
  assert.equal(counts.interrupted,1);assert.equal(counts.revised,1);
  assert.equal(counts.unavailable,1);
});
test('the same guard can be evaluated with or without the withheld skill',()=>{
  for(const suffix of ['arrival','visits']){
    assert.ok(configuration('factoredguarded'+suffix).guardCondition);
    assert.equal(configuration('factoredearlier'+suffix).guardCondition,false);
    assert.equal(configuration('factoredguarded'+suffix).inspectVisits,false);
  }
});
