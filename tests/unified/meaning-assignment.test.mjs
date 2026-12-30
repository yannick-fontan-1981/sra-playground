import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {assignmentCounts,bind,checkAssignment,chooseAssignment,completion,project,recover}
  from '../../src/gsa/factors/meaning-assignment.mjs';
import {concur,MeaningAssignment} from '../../src/gsa/factors/assignment-questions.mjs';
import {examine} from '../../scripts/unified/assignment-study.mjs';
import {read} from '../../scripts/unified/harness.mjs';

const h={capacity:[1,1,1],amounts:[[1,0,0],[0,1,0],[0,0,1],[1,1,0]],law:'clip'};
const base={values:[0,0,0],capacity:h.capacity,allowed:[[1],[1],[1]],
  active:[0,1,2,3],left:3,samples:[],models:[h]};
test('Small exclusive domains and every attainable joint value agree with direct enumeration',()=>{
  const result=examine();
  assert.deepEqual(result,read('docs/unified/evidence/U592e-finite.json'));
  assert.equal(result.outcomes.conditions,9216);
  assert(result.outcomes.nonlocal>0);
});
test('Independently possible obligations can be impossible under one assignment',()=>{
  const a=recover(h,[]),b=recover(h,[],{joint:false});
  const future=project(a,base.values,[0]);
  const incompatible=completion(a,future,base.allowed);
  assert.equal(incompatible.kind,'refused');
  assert(incompatible.witness.rows.length>incompatible.witness.slots.length);
  assert.equal(completion(b,future,base.allowed).kind,'possible');
  assert.equal(completion(a,project(a,base.values,[0,1,2]),base.allowed).kind,'guaranteed');
  assert.equal(completion(a,future,[[1],null,null]).kind,'possible');
});
test('Assignments can be narrowed after another proposal acts, even if the symbols did not match',()=>{
  const samples=[{a:base.values,i:0,b:[0,1,0]}];
  assert(!recover(h,samples,{named:true}).possible);
  assert.deepEqual(recover(h,samples).roles,[[1,2],[0],[1,2]]);
  const m=assignmentCounts();
  const changed={...base,values:samples[0].b,active:[1,2,3],samples};
  assert.equal(chooseAssignment(changed,{identity:true}),undefined);
  const proposal=chooseAssignment(changed,{},m);
  assert.equal(m.aligned,0);assert.equal(m.latent,1);assert(proposal);
  assert.equal(chooseAssignment({...changed,samples:[...samples,{i:0,a:base.values,b:[0,0,1]}]}),undefined);
});
test('Arbitrary source order has no effect without a naming prior',()=>{
  const a=chooseAssignment(base,{unbound:true});
  const instances=[[1,0,2],[2,1,0],[0,2,1],[2,0,1],[1,2,0]];
  for(const order of instances){
    const models=[{...h,amounts:h.amounts.map(v=>order.map(i=>v[i]))}];
    const b=chooseAssignment({...base,models},{unbound:true});
    assert.deepEqual(b.alternatives,a.alternatives);
    assert.deepEqual(b.forecasts,a.forecasts);
    assert.equal(b.index,a.index);
  }
});
test('Terminal projections cannot reuse a spent command, exceed budget or skip an earlier finish',()=>{
  const r=recover(h,[]);
  assert(checkAssignment(r,base.values,[3,2],base.allowed,2,base.active));
  assert(!checkAssignment(r,base.values,[3,2],base.allowed,1,base.active));
  assert(!checkAssignment(r,base.values,[3,2],base.allowed,2,[1,2]));
  assert(!checkAssignment(r,base.values,[3,3,2],base.allowed,3,base.active));
  assert(!checkAssignment(r,base.values,[3,2,1],base.allowed,3,base.active));
  assert.equal(project(r,base.values,[0,0]),undefined);
  assert.equal(chooseAssignment({...base,left:1}),undefined);
});
test('Additional unrelated marks do not license accepting a partial proof',()=>{
  assert.equal(chooseAssignment({...base,values:[1,1,1]}),undefined);
  assert.equal(chooseAssignment({...base,active:Array.from({length:100},(_,i)=>i)}),undefined);
  assert.equal(chooseAssignment({...base,allowed:[[],[1],[1]]}),undefined);
  assert.equal(chooseAssignment({...base,models:[{...h,amounts:[[-1,0,0]]}]}),undefined);
  assert.equal(chooseAssignment({...base,avoid:()=>true}),undefined);
  assert.equal(bind([[0],[0],[1,2]],3).possible,false);
});
test('Distinct readings do not silently override each other',()=>{
  const a={d:6,p:[1,1],proof:{cohort:5}},b={d:6,p:[1,1],proof:{assignment:8}};
  assert.equal(concur(a,{...b,p:[2,1]}),undefined);
  assert.deepEqual(concur(a,b).proof,{cohort:5,assignment:8});
  assert.equal(concur(undefined,b),b);
  const learner=new MeaningAssignment(assignmentCounts(),{active:true});
  assert.equal(learner.consider([],{},[6],null,null,null,false,true,4),undefined);
});
test('Symbol naming, row independence and the integrated edition are independently removable',()=>{
  const named=configuration('factorednamedbinding'),a=configuration('factoredjointbinding');
  assert.deepEqual(named,{...a,namedEdges:true});
  assert.deepEqual(configuration('factoredlatentbindingwithoutanonymousroles'),a);
  assert.deepEqual(configuration('factoredloosebindingwithoutindependentedges'),configuration('factoredlatentbinding'));
  assert.deepEqual(configuration('factoredreversedbindingwithoutreversealphabet'),configuration('factoredlatentbinding'));
  assert.deepEqual(configuration('factoredbindinghandoverwithoutstudyassignmentuseassignment'),
    configuration('factoredrelationalhandover'));
});
