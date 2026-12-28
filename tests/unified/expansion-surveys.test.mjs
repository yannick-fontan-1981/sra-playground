import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Diagnosis,transient,spreadEvidence,calibrated,paidDecision,transplant} from '../../src/gsa/factors/diagnosis.mjs';
import {inquiry} from '../../src/gsa/factors/decision-tree.mjs';
import {rebind,contrastAssignments,exposureCost} from '../../src/gsa/factors/observation-cost.mjs';

const points=[[0,0],[2,0],[0,2],[2,2]];
const frame=(...ids)=>{
  const a=Array.from({length:3},()=>[0,0,0]);
  for(const i of ids){const [x,y]=points[i];a[y][x]=1}
  return a;
};
test('W040 M · a displaced transient can propagate without simultaneous illumination',()=>{
  const film=[frame(),frame(0),frame(1,2),frame(3),frame()];
  assert.equal(spreadEvidence(points,[0],frame(),film),undefined);
  assert.deepEqual(transient(points,[0],frame(),film),{first:1,last:3,segments:3,peak:2,spread:true,transient:true});
});
test('W040 P · identical endpoints with incomplete or missing intermediate evidence leave the cause open',()=>{
  for(const film of [[frame(),frame()],[frame(0),frame(1),frame()],[],[frame(0),frame(),frame(1,2,3)],[[[]]]])
    assert.equal(transient(points,[0],frame(),film),undefined);
  assert(transient(points,[0],frame(),[frame(0),frame(1),frame(2),frame(3),frame()]));
});
test('W041 M · equal instrument indices can refer to a different origin, aperture or set of points',()=>{
  const a=calibrated([[0,1]],0,points),b=calibrated([[2,3]],0,points),c=calibrated([[0,2]],0,points);
  assert.deepEqual(a.extent,b.extent);assert.notDeepEqual(a.origin,b.origin);
  assert.deepEqual(a.origin,c.origin);assert.notDeepEqual(a.extent,c.extent);
  assert.equal(calibrated([[0,8]],0,points),undefined);
});
test('W041 P · restore the former reference after reinterpretation, allowing a reordered reading',()=>{
  const old=calibrated([[0,1]],0,points),shift=points.map(([x,y])=>[3*x+2,y+5]);
  assert.notDeepEqual(calibrated([[0,1]],0,shift),old);
  assert.deepEqual(calibrated([[2,3]],0,points.toReversed()),old);
  const row={names:['a','b','c'],entry:{domain:[0],initial:[0,1]}};
  assert.deepEqual(rebind(row,['c','a','b']).domain,[1]);
  assert(rebind(row,row.names).restored);
});
test('W042 M · resolving identity can leave a paid change of mode and confirmation',()=>{
  const sets=[[0],[1],[2]];
  assert.equal(paidDecision([1],sets,2,{change:2}),undefined);
  const q=paidDecision([1],sets,3,{change:2});
  assert(q.ready&&q.known);assert.equal(q.remaining,3);
  assert(!paidDecision([1],[[0,1],[2]],1));
});
test('W042 P · fund all confirmation branches before paying for an experiment',()=>{
  const run=left=>inquiry({allow:[[1],[2]],tests:[[[0],[1]]],travel:()=>2,
    commit:(_,a)=>a===1?1:3,priceLimit:left});
  assert.equal(run(4).within,false);assert.equal(run(5).policy.price,5);
  assert(!paidDecision([1,2],[[0,1],[2]],1));
  assert.equal(paidDecision([1,2],[[0,1],[2]],2).remaining,2);
});
const probe={answer:[2,0],credit:true,revealed:true,before:3,after:1};
test('W061 M · an informative reveal need not be a material precondition for an identical declaration',()=>{
  const alone=exposureCost([probe],probe.answer);
  assert.equal(alone.necessary,undefined);assert(alone.useful);
  const q=exposureCost([probe,{...probe,revealed:false}],probe.answer);
  assert.equal(q.necessary,false);assert.equal(q.material,1);assert.equal(q.justified,2);
});
test('W061 P · only a matched intervention separates the cost of evidence from the price of a validated answer',()=>{
  const direct={...probe,revealed:false,credit:false};
  assert.equal(exposureCost([probe,{...direct,answer:[1,0]}],probe.answer).necessary,undefined);
  const q=exposureCost([probe,direct],probe.answer,{probe:4,commit:2});
  assert(q.necessary);assert.equal(q.justified,6);assert.equal(q.material,6);
  assert(exposureCost([probe,direct,{...direct,credit:true}],probe.answer).conflict);
});
const sample=(answers,credit)=>({answers,credit}),domains=[[0,1],[0,1],[0,1]];
const reject=sample([0,0,0],false);
test('W062 M · rejecting a collective declaration leaves all individual alternatives live',()=>{
  const q=contrastAssignments(domains,reject.answers,[reject]);
  assert.equal(q.singles.length,3);assert.equal(q.pairs.length,3);
  assert.deepEqual(q.surviving.allowed,domains);assert.equal(q.surviving.survivors,7);
  assert.deepEqual(q.contrasts,[]);
  assert(contrastAssignments(domains,reject.answers,[],1).cut);
});
test('W062 P · a joint contrast requires both single edits as controls',()=>{
  const evidence=[reject,sample([1,1,0],true),sample([1,0,0],false)];
  const read=()=>contrastAssignments(domains,reject.answers,evidence).contrasts;
  assert.deepEqual(read(),[]);
  evidence.push(sample([0,1,0],false));assert.deepEqual(read(),[{indices:[0,1],credit:true}]);
  evidence.push(sample([0,0,1],true));assert(read().some(t=>t.indices.join()==='2'));
});
test('W063 M · same return point can carry different beliefs, and changed geometry invalidates a receipt',()=>{
  const q=new Diagnosis(null,{surveyLaws:true});
  q.index={points};q.tests=2;q.belief=[0,1];
  const snapshot=q.memoryForReset();
  q.boundary();assert.equal(q.memoryForReset(),undefined);
  assert.deepEqual(transplant(snapshot,points.toReversed()),[3,2]);
  assert.equal(transplant(snapshot,points.with(1,[2,1])),undefined);
  assert.equal(transplant(snapshot,points.with(1,points[0])),undefined);
});
test('W063 P · returning with portable evidence removes a now redundant probe',()=>{
  const ids=transplant({points,belief:[3]},points.toReversed());
  const sets=[[0],[1],[2],[3]];
  assert.equal(paidDecision(points.map((_,i)=>i),sets,1),undefined);
  const q=paidDecision(ids,sets,1);assert(q.ready);assert.equal(q.index,0);
  assert.equal(rebind({names:['x','y'],entry:{domain:[0]}},['x','x']),undefined);
});
test('transient and contractual observations can be independently removed',()=>{
  assert(configuration('factoredsurveys').surveyLaws);
  assert.deepEqual(configuration('factoredsurveyswithoutsurveys'),configuration('factoredcontactlaws'));
});
