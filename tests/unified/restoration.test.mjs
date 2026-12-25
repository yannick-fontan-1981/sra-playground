import assert from 'node:assert/strict';
import test from 'node:test';
import {scan,representation} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
import {footprint,reversedPart,compensations,interrupted,repairControl,afterReturn,reviewRepair,offerRepair,bindRepair} from '../../src/gsa/factors/restoration.mjs';

const a={d:5},b={d:4};
function scene(x,energy,other=false){
  const rows=Array.from({length:20},()=>Array(20).fill(0));
  rows[6][x]=2;
  rows[6][10]=9;
  if(energy)rows[13][7]=8;
  if(other)rows[12][14]=8;
  return scan(rows);
}
const make=(u,c,v,ref)=>footprint(transition(u,c,v,ref));
const prior=()=>[make(scene(6,false),a,scene(6,true),'a'),
  make(scene(6,true),b,scene(7,false),'b')];
function initial(){
  const s=scene(7,false);
  const terms=[s.label([7,6]),s.label([10,6])];
  const refusal={c:b,ref:'denied',plan:{terms,route:[4,4,4]},snapshot:{hash:'old'},
    facts:[{relation:'placement',subject:'o'+terms[0].i,expect:[8,6]}]};
  const observed=[{matched:false}];
  const e={interventions:prior()};
  const failure=()=>reviewRepair(e,refusal,transition(s,b,s,refusal.ref),false,observed);
  return {s,e,terms,refusal,observed,failure};
}
const plan=(e,s,left=6)=>{
  const items=[];
  offerRepair(e,s,[4,5],left,items);
  return items[0];
};
test('the evidence is selective, spatial and subject to protection',()=>{
  const h=prior();
  assert.equal(reversedPart(...h),1);
  assert.equal(compensations(h,b,2)[0].mass,1);
  assert.deepEqual(compensations(h,b,8),[]);
  const restore=make(scene(7,false),a,scene(6,true),'inverse');
  assert.equal(reversedPart(restore,h[1]),h[1].changes.size);
  assert.deepEqual(compensations([restore,h[1]],b),[]);
  assert.equal(make(scene(6,true),b,scene(6,true),'ignored'),undefined);
  assert.equal(reversedPart({...h[0],w:99},h[1]),0);
});
test('a failed forecast needs an explicit definite observation and a reachable reference',()=>{
  const {refusal:p,observed}=initial();
  assert.deepEqual(interrupted(p,observed).r.end,[10,6]);
  assert.equal(interrupted(p,[{matched:null}]),undefined);
  p.plan.route.pop();
  assert.equal(interrupted(p,observed),undefined);
  p.plan.route.push(2);
  assert.equal(interrupted(p,observed),undefined);
});
test('return before trying the missing prerequisite costs one move and requires the same public state',()=>{
  const {failure,s,e}=initial();
  assert.equal(failure().denied,'denied');
  assert.equal(plan(e,s,5),undefined);
  assert.equal(repairControl(e,{canUndo:true,left:6}),undefined);
  assert.equal(repairControl(e,{canUndo:false,left:7}),undefined);
  const t=repairControl(e,{canUndo:true,left:7,o:{observation_ref:'return'}});
  assert.equal(t.host,'undo');
  assert.equal(t.before.hash,'old');
  afterReturn(e,t,false);
  assert.equal(plan(e,s),undefined);
  assert.equal(e.interventions.length,0);
});
test('the command resumes only after the material is restored and the actor and reference survive',()=>{
  for(const next of [scene(7,false),scene(7,false,true),scene(6,true)]){
    const {failure,s,e}=initial();
    failure();
    const supply=plan(e,s);
    const got=reviewRepair(e,{plan:supply,c:a,ref:'s'},
      transition(s,a,next,'s'),false,[]);
    assert.equal(got.confirmed,false);
    assert.equal(plan(e,next),undefined);
    if(next.label([7,6])&&!got.restored)assert.equal(failure(),undefined);
  }
});
test('a controlled trial justifies another pair only if the same contribution is consumed',()=>{
  for(const used of [false,true]){
    const {failure,e,s}=initial();
    failure();
    const t=repairControl(e,{canUndo:true,left:9,o:{observation_ref:'return'}});
    afterReturn(e,t,true);
    const supply=plan(e,s);
    assert.deepEqual(supply.route,[5,4,5,4,5,4]);
    const ready=scene(7,true);
    const trial=transition(s,a,ready,'s');
    const questions=[];
    bindRepair(supply,representation(s,'s',0),(...args)=>questions.push(args),e);
    e.previous=trial;
    assert.equal(questions[0][4](ready),true);
    const restored=reviewRepair(e,{plan:supply,c:a,ref:'s'},trial,false,[]);
    assert.deepEqual(restored,{confirmed:true,restored:1});
    const retry=plan(e,ready,5);
    assert.deepEqual(retry.route,[4,5,4,5,4]);
    const n=scene(8,!used);
    const pairing=reviewRepair(e,{plan:retry,c:b,ref:'retry',facts:[{relation:'registrationStep'}]},
      transition(ready,b,n,'retry'),false,[{matched:true}]);
    assert.equal(pairing.controlled,true);
    assert.equal(pairing.used,Number(used));
    assert.deepEqual(plan(e,n)?.route,used?[5,4,5,4]:undefined);
  }
});
test('an ordinary undo cannot certify a controlled experiment and each contribution can be removed',()=>{
  const {e,failure}=initial();
  failure();
  afterReturn(e,{host:'undo'},true);
  assert.equal(e.condition,undefined);
  assert.equal(configuration('factoredinvariant').repair,false);
  assert.equal(configuration('factoredremedy').repair,true);
  assert.equal(configuration('factoredremedywithoutrepair').repair,false);
  assert.equal(configuration('factoredremedywithoutisolate').noIsolate,true);
  assert.equal(configuration('factoredremedywithoutrenewal').noRenewal,true);
});
