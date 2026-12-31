import test from 'node:test';
import assert from 'node:assert/strict';
import {obligation,witness,discharge} from '../../src/gsa/knowledge/atlas/address-discharge.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';

const meter=options=>measure(initialEffort(),options);
const next=()=>({plan:[3],trace:{allowed:[3]}});
function setup(){
  const points=Array.from({length:4},(_,i)=>({bbox:[i,0,i,0]}));
  const state={field:{points,goals:[3]},where:1,scope:'trail',signature:[6],visited:new Set([0,1])};
  const proposal={plan:[2,3],cover:true,trace:{}};
  const due=obligation(state,proposal);
  const before={rows:[[6,6,0,0]]},after={rows:[[6,6,6,0]]};
  const receipt={target:2,trace:{survives:[6]}},answer={displaced:true};
  state.where=2;state.visited.add(2);
  const proof=()=>witness(due,state,before,after,receipt,answer,meter());
  state.tail={route:[3],evidence:proof()};
  return {state,due,before,after,receipt,answer,proof};
}

test('a forecast of the last obligation precedes the independent proposal',()=>{
  const {state,due}=setup(),cost=meter();
  assert.deepEqual(due,{kind:'coverage',contact:2,goal:3,due:[2]});
  assert.equal(obligation(state,next()),undefined);
  assert.equal(obligation(state,{cover:true,plan:[2,3]}),undefined);
  const result=discharge(state,next(),cost);
  assert.deepEqual(result,{...due,witness:'retained-mark',fresh:[6],open:[],replanned:1});
  assert.deepEqual(result,discharge(state,next(),meter({direct:true})));
  assert(cost.report().calls.some(c=>c.term==='world.goal.finish'));
  assert.equal(discharge(state,next(),meter({withdraw:['world.goal.finish']})),undefined);
  state.visited.delete(0);state.visited.delete(2);
  assert.equal(obligation(state,{cover:true,plan:[2,3]}),undefined);
});

test('a mark on arrival must be new, predicted and retained on every visited site',()=>{
  for(const disturb of [x=>x.before.rows[0][2]=6,x=>x.after.rows[0][2]=0,
    x=>x.after.rows[0][0]=0,x=>x.receipt.trace.survives=[9],x=>x.receipt.target=1,
    x=>x.answer.displaced=false,x=>x.state.scope='unknown']){
    const x=setup();disturb(x);
    assert.equal(x.proof(),undefined);
  }
});

test('changed project, unsupported next contact, new obligations and contrary evidence cancel priority',()=>{
  for(const disturb of [(s,p)=>p.trace.allowed=[],s=>s.tail.route=[1],s=>s.tail.evidence=undefined,
    s=>s.visited.delete(0),s=>s.where=0,s=>s.signature=[9],s=>s.field.goals=[3,1],
    s=>s.dependency={invalid:true},(s,p)=>p.plan=[1,3]]){
    const {state}=setup(),p=next();disturb(state,p);
    for(const direct of [false,true])assert.equal(discharge(state,p,meter({direct})),undefined);
  }
  const {state}=setup();
  assert.equal(discharge(state,next(),measure({...initialEffort(),tests:0})),undefined);
});

test('activation has to be measured on the predicted receiver and still release the goal',()=>{
  const {state,before,after}=setup();
  const due=obligation(state,{binding:true,plan:[2,3],trace:{missing:[2]}});
  const evidence=(changed,advances=true,invalid=false)=>witness(due,state,before,after,
    {target:2,condition:{advances}},{displaced:true,condition:{changed,invalid}},meter());
  assert(!evidence(false));assert(!evidence(true,false));assert(!evidence(true,true,true));
  state.tail.evidence=evidence(true);
  state.dependency={released:true,receiver:3,observed:new Set([0,2]),parts:[0,2]};
  const result=discharge(state,next(),meter());
  assert.equal(result.witness,'receiver-change');
  assert.deepEqual(result,discharge(state,next(),meter({direct:true})));
  for(const effect of [{released:false},{invalid:true},{receiver:1},{observed:new Set([0])},{parts:[0,1,2]}]){
    const candidate={...state,dependency:{...state.dependency,...effect}};
    assert(!discharge(candidate,next(),meter()));
  }
});
