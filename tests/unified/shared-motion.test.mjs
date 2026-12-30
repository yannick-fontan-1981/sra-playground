import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Passage} from '../../src/gsa/factors/passage.mjs';
import {routes} from '../../src/gsa/factors/receiver-route.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {motionCounts,motionFrom,nextMotion,collectMotion,composeMotion} from '../../src/gsa/factors/shared-motion.mjs';

function board(x){
  const d=5;
  return scan(Array.from({length:7*d},(_,j)=>Array.from({length:9*d},(_,i)=>
    i<d||j<d||i>=8*d||j>=6*d?1:Math.floor(i/d)===x&&Math.floor(j/d)===3&&
      (i%d===j%d||i%d+j%d===d-1)?4:0)));
}
function scene(){
  const r=new Passage(),s=board(3),stats=motionCounts();
  r.observe(board(1),board(2),4);r.observe(board(2),s,4);
  const view=r.read(s);
  const g={rate:5,center:view.actor.source,sign:[1,1]};
  const donor={rules:new Map([[1,1]]),projector:(now,group)=>{
    assert.equal(now,s);assert.equal(group,g);
    return q=>q[0]===22&&q[1]===17?{to:[32,17],earlier:2,contradictions:0,
      alternatives:[2],ref:'previous public displacement'}:undefined;
  }};
  return {r,s,view,g,donor,stats};
}
test('share a measured consequence only under a unique metric and actor correspondence',()=>{
  const {s,view,g,donor,stats}=scene();
  assert.equal(motionFrom(s,[g],{rules:new Map()}),undefined);
  assert.equal(motionFrom(s,[g,g],donor)(view,stats),undefined);
  for(const wrong of [{...g,rate:4},{...g,center:[24,17]},{...g,sign:[1,-1]}])
    assert.equal(motionFrom(s,[wrong],donor)(view,stats),undefined);
  assert.equal(stats.ambiguous,1);assert.equal(stats.missing,3);
  const project=motionFrom(s,[g],donor)(view,stats);
  const tile=view.m.at([4,3]),prediction=project(tile);
  assert.deepEqual(prediction.from,[4,3]);assert.deepEqual(prediction.to,[6,3]);
  assert.equal(project(view.m.at([5,3])),undefined);
  assert.equal(project(tile),prediction);assert.equal(stats.forecasts,1);
  const misaligned=motionFrom(s,[g],{...donor,projector:()=>()=>({to:[31,18]})})(view,stats);
  assert.equal(misaligned(tile),undefined);
});
test('the downstream planner still chooses its own goal and honors refusals on the approach',()=>{
  const {r,s,view,g,donor,stats}=scene();
  const shift=motionFrom(s,[g],donor)(view,stats);
  const value={belief:.9,yes:9,no:1},rules={advance:{local:value},credit:{local:value,site:value}};
  const prior={site:value,parts:value,position:value};
  const paths=(goal,shift,refused=new Set(),avoid=new Set())=>routes(view,r,rules,prior,
    [1,2,3,4],3,refused,new Set(),undefined,{goals:new Set([goal]),avoid,shift}).plans;
  const before=paths('6,3');
  const result=composeMotion(paths('6,3',shift),before,stats);
  assert.equal(before[0].steps,3);assert.equal(result[0].steps,1);
  assert.equal(stats.shortened,1);
  assert.equal(nextMotion(result[0],stats).after,0);
  assert.equal(paths('7,3',shift)[0].steps,2);
  const barrier=new Set(['3,3>4,3|'+view.m.at([4,3]).code]);
  assert(!paths('6,3',shift,barrier).some(t=>t.steps===1));
  assert.equal(paths('7,3',shift,new Set(),new Set(['6,3'])).length,0);
  assert.equal(composeMotion([],before,stats),before);
});
test('a measured landing distinguishes instant transport from a normal step and a missing frame',()=>{
  const {view,stats}=scene();
  const test={command:{d:4},proof:{shift:{after:0,to:[6,3]}}};
  const measure=(next,d=4,credit=false)=>collectMotion(stats,view,next,test,d,credit);
  assert.equal(measure(board(6)),true);
  assert.equal(measure(board(4)),false);
  assert.equal(measure(board(6),3),undefined);
  assert.equal(measure(undefined),undefined);
  assert.equal(measure(board(6),4,true),undefined);
  assert.deepEqual([stats.issued,stats.confirmed,stats.contradicted,stats.unobserved,stats.intervened],
    [4,1,1,2,1]);
});
test('movement exchange and support overlap are orthogonal switches',()=>{
  const policies=['rebuiltarrival','continuityarrival','shiftedarrival','combinedarrival','combinedvisits'];
  assert.deepEqual(policies.map(k=>configuration('factored'+k)).map(t=>
    [t.hideArrival,t.inferSurface,t.sharedMotion].map(Number).join('')),['100','110','101','111','011']);
});
