import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scopeFamilies,reviseIntervention} from '../../src/gsa/factors/response-patterns.mjs';
import {evidence,learnScope,courses} from '../../src/gsa/factors/interventions.mjs';
import {offer,reflect,remaining} from '../../src/gsa/factors/insets.mjs';
import {inspect} from '../../src/gsa/factors/autonomy.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const rect=(w,h)=>Array.from({length:w*h},(_,i)=>[i%w,Math.floor(i/w)]);
const near=([x,y],[a,b])=>Math.abs(a-x)+Math.abs(b-y)<=1;
function apply(points,hit,values,i){
  return values.map((v,k)=>hit(points[i],points[k])?1-v:v);
}
const controls=points=>points.map((_,origin)=>({origin,variable:origin,linked:[],sign:''}));
function record(h,signals,i,values,next){
  const t=learnScope(h,courses(signals)[i],i,values,next,h.samples.length);
  t.context=values.slice();
  return t;
}
test('a hidden support is censored at the edge and excludes observed negative pairs',()=>{
  const points=rect(5,4).filter(([x,y])=>x!==2||y!==1);
  const contact=i=>points.flatMap((p,j)=>near(points[i],p)?[j]:[]);
  const samples=[{variable:0,changed:contact(0)}];
  const initial=scopeFamilies(points,samples);
  assert(initial.some(t=>t.censored[6]>0));
  assert(initial.some(t=>t.censored[6]===0));
  for(const i of [6,15])samples.push({variable:i,changed:contact(i)});
  for(const f of scopeFamilies(points,samples))assert.deepEqual(f.masks,points.map((_,i)=>contact(i)));
  assert(scopeFamilies(points,samples).length);
  assert.deepEqual(scopeFamilies(points,[...samples,{variable:0,changed:[]}]),[]);
});
test('joint effects can be undone even though the only unsatisfied address is not a useful start',()=>{
  const points=rect(4,3),signals=controls(points),history=evidence();
  const goal=points.map(([x,y])=>(x+y)%2);
  const allowed=goal.map(v=>[v]);
  const change=(a,i)=>apply(points,near,a,i);
  for(const i of [0,5])record(history,signals,i,goal,change(goal,i));
  const values=goal.with(2,1-goal[2]);
  const plan=reviseIntervention({points,values,allowed,signals},history);
  assert(plan.path.length>1);
  assert.deepEqual(plan.path.reduce(change,values),goal);
  assert.notEqual(reviseIntervention({points,values,allowed,signals},history,plan.path.length-1)?.revision.purpose,'restore');
  assert.equal(reviseIntervention({points,values,allowed,signals},history,0),undefined);
  assert.deepEqual(change(values,plan.index),plan.prediction);
});
test('learn a cycle on arbitrary tokens, preserving free sites and intermediate values',()=>{
  const points=rect(2,2),signals=controls(points),h=evidence();
  const values=['a','b','d','a'],allowed=[['c'],['b'],null,['a','b']];
  record(h,signals,0,values.with(0,'b'),values.with(0,'c'));
  record(h,signals,1,values.with(1,'a'),values);
  const p=reviseIntervention({points,values,signals,allowed},h);
  assert.deepEqual(p.path,[0,0]);
  assert.deepEqual(p.prediction,['b','b','d','a']);
  record(h,signals,1,values.with(1,'a'),values.with(1,'d'));
  assert.equal(reviseIntervention({points,values,signals,allowed},h),undefined);
});

const points=rect(9,9);
function display(values){
  return scan(Array.from({length:28},(_,v)=>Array.from({length:28},(_,u)=>
    !((u%3)&&(v%3))?7:values[Math.floor(v/3)*9+Math.floor(u/3)])));
}
const options=configuration('factoredwidescope');
const field=()=>({transmitted:{},tried:new Map()});
function step(e,values,left=50,opt=options){
  const plans=[];
  offer(display(values),[6],opt,e,plans,left);
  return plans.find(t=>t.reconcile?.issue);
}
test('a surprise changes the model of a click independently of the model of completion',()=>{
  const goal=points.map(([x,y])=>(x+y)%2),e=field();
  const values=apply(points,near,goal,21);
  const first=step(e,values);
  assert(first);
  assert.equal(first.reconcile.proof.model.tentative,true);
  const next=apply(points,near,values,first.reconcile.proof.index);
  assert.notDeepEqual(next,goal);
  assert.equal(step(field(),values,50,configuration('factoredwidescopewithoutbroadscope')),undefined);
  reflect(e,{plan:first},display(next),false,1,true);
  const second=step(e,next).reconcile.proof;
  assert(second.revision);
  assert.deepEqual(second.path.reduce((v,i)=>apply(points,near,v,i),next),goal);
  let state=next;
  for(let j=0;j<second.path.length;j++){
    const plan=step(e,state);
    state=apply(points,near,state,plan.reconcile.proof.index);
    reflect(e,{plan},display(state),false,j+2,true);
  }
  assert.deepEqual(state,goal);
  assert.equal(step(e,goal),undefined);
  assert.equal(first.reconcile.issue.stop,second.path.length+1);
});
test('use interventions of a peer only in the same field and before a transition',()=>{
  const goal=points.map(([x,y])=>(x+y)%2),e=field();
  const values=apply(points,near,goal,21);
  const s=display(values);
  step(e,values);
  const peer={plan:{},field:inspect(e,s,[6],[1,1],remaining)};
  const result=display(apply(points,near,values,0));
  reflect(e,peer,result,true,20,true);
  assert(!e.records);
  reflect(e,peer,result,false,21,true);
  assert.equal([...e.records.values()][0].samples.length,1);
  assert.equal([...e.records.values()][0].samples[0].ref,21);
});
test('an exactly symmetric patch gives no direct proof of damage',()=>{
  const goal=points.map(([x,y])=>(x+y)%2);
  assert.equal(step(field(),apply(points,near,goal,40)),undefined);
});
