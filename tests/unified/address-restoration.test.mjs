import {test} from 'node:test';
import assert from 'node:assert/strict';
import{recoveryMemory}from'../../src/gsa/knowledge/atlas/address-restoration.mjs';import{begin}from'../../src/gsa/knowledge/atlas/address-intent.mjs';import{measure}from'../../src/gsa/knowledge/atlas/address-effort.mjs';import{initialEffort}from'../../src/gsa/knowledge/atlas/projects.mjs';import{conditions}from'../../src/gsa/knowledge/atlas/episode-conditions.mjs';
const configure=()=>{
  const frame=[[1,4,2,3,4,7,1]],menu=[6],scene={rows:frame};
  const points=frame[0].map((_,i)=>({p:[i,0],bbox:[i,0,i,0]}));
  const edges=[[1,3],[2],[4],[4],[5],[6],[]].map(a=>a.map(to=>({to})));
  const h={start:0,points,edges,condition:{},tracks:[],goals:[6],base:1};
  const state=begin(h);
  const cost=measure(initialEffort());
  [state.dependency]=conditions({receiver:6,roles:[[1],[8],[8],[3],[1],[1],[8]]},cost);
  return {frame,scene,menu,state,cost};
};
function make(options={},left=6){
  const {frame,menu,state,cost,scene}=configure();
  const a=recoveryMemory({onlyAfter:true,...options});
  a.snapshot(state,scene,menu,1);
  state.where=5;state.visited.add(5);
  a.snapshot(state,scene,menu,2);
  state.impeded=true;
  const evidence={};
  const action=a.request(state,left,cost,evidence);
  return {a,action,evidence,frame,menu,cost};
}
test('a changed position can be worth a paid restoration, a repeated refusal is not',()=>{
  const {a,action,evidence,frame,menu,cost}=make();
  assert.equal(evidence.inspections[0].lack,'same-obstruction');
  assert.equal(action.host,'reset');
  assert.equal(action.plan.length+action.price,6);
  a.boundary({host:'reset'});
  const result=a.restored(frame,menu,5,cost);
  assert(result.record.exact);
  assert(result.state.impeded);
  assert.equal(result.state.where,0);
  assert.deepEqual([...result.state.visited],[0]);
  assert.equal(result.state.dependency.observed.size,0);
  assert(cost.budget.walks<initialEffort().walks);
  assert.equal(a.restored(frame,menu,5,cost),undefined);
});
test('restoration cannot borrow time and has to be justified by a new lesson',()=>{
  assert.equal(make({},5).action,undefined);
  assert.equal(make({noDenial:true}).action,undefined);
  assert.equal(make({undoOnly:true}).action,undefined);
  const {a,cost,frame,menu}=make({forget:true});
  a.boundary({host:'reset'});
  const q=a.restored(frame,menu,5,cost);
  assert.equal(q.state,undefined);
  assert(q.record.discarded);
});
test('no transplant to a different frame, available command set, or budget',()=>{
  for(const what of ['frame','menu','budget']){
    const {a,cost,frame,menu}=make();
    a.boundary({host:'reset'});
    const n=structuredClone(frame);
    if(what==='frame')n[0][0]++;
    const result=a.restored(n,what==='menu'?[1]:menu,what==='budget'?6:5,cost);
    assert.equal(result.lack,'unverified-restoration');
    assert.equal(result.state,undefined);
  }
});
test('another command supersedes the recovery request',()=>{
  const {a,frame,menu,cost}=make();
  a.clear();
  a.boundary({host:'reset'});
  assert.equal(a.restored(frame,menu,5,cost),undefined);
});
test('an undo can preserve a reading while discarding progress in the erased branch',()=>{
  const {frame,menu,state,cost,scene}=configure();
  state.dependency=undefined;
  state.field.edges=[[1],[2],[3],[4],[5],[6],[]].map(a=>a.map(to=>({to})));
  const a=recoveryMemory({noProtection:true});
  a.snapshot(state,scene,menu,1);
  state.where=3;state.visited.add(3);state.scope='trail';state.signature=[8];
  const result=a.request(state,7,cost,{});
  assert.equal(result.host,'undo');
  assert.equal(result.plan.length,6);
  a.boundary({host:'undo'});
  const q=a.restored(frame,menu,6,cost);
  assert.equal(q.state.scope,'trail');
  assert(!q.state.visited.has(3));
  assert.deepEqual(q.state.signature,[8]);
  assert(!q.state.spent.size);
});

test('only the assigned control survives the checked return',()=>{
  for(const retry of ['precaution','decorations','same','avoid']){
    const {frame,menu,state,cost,scene}=configure();
    const a=recoveryMemory({onlyAfter:true,retry});
    a.snapshot(state,scene,menu,1,3);
    state.where=5;state.visited.add(5);state.impeded=true;
    assert(a.request(state,6,cost,{}));
    a.boundary({host:'undo'});
    const restored=a.restored(frame,menu,5,cost);
    assert.equal(restored.record.knowledge,undefined);
    assert.equal(restored.record.expected,undefined);
    assert(!restored.state?.impeded);
    if(retry==='avoid')assert.deepEqual([...restored.state.forbidden.get(0)],[3]);
    else if(retry==='same')assert.equal(restored.state.forbidden.size,0);
    else assert.equal(restored.state,undefined);
  }
});
