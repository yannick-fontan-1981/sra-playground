import assert from 'node:assert/strict';
import test from 'node:test';
import {at} from '../../src/gsa/factors/scene.mjs';
import {MotionPrefix,grade,assess} from '../../scripts/unified/latent-lattices.mjs';

const menu=[1,2,3,4];
const scene=(x,y,copies=1)=>{
  const objects=Array.from({length:copies},(_,i)=>({kind:'a',p:[x+i,y],area:3,copies}));
  return {objects,kinds:new Map([['a',objects]])};
};
const trainee=()=>{
  const t=new MotionPrefix();
  t.observe(scene(9,5),1,scene(11,3),1);
  t.observe(scene(11,3),4,scene(13,5),2);
  return t;
};
function trial(t,s,idx,deviations={}){
  const plan=t.plan(s,menu);
  const returns=menu.map((action,i)=>({action,q:plan.predictions[i],credit:0,...deviations[action]}));
  const result={...plan,index:idx,returns};
  return {...result,...grade(t.choice,result)};
}
test('Infer a skew lattice from two distinct translations, before any probe',()=>{
  const t=trainee();
  assert.deepEqual(t.choice.basis,[[-2,2],[2,2]]);
  assert.equal(t.choice.cellArea,8);
  assert.equal(t.plan(scene(13,5),[1,4]),undefined);
  const a=trial(t,scene(13,5),2);
  assert.deepEqual(a.predictions,[[15,3],[11,7],[11,3],[15,7]]);
  assert.equal(a.counts[0],4);
  assert.equal(Math.max(...a.counts.slice(1)),2);
  assert.equal(t.plan(scene(13,5),menu),undefined);
  const b=trial(t,scene(15,7),3,{1:{q:null,credit:1},3:{q:[15,7]}});
  assert.equal(assess({choice:t.choice,trials:[a,b]}).replicated,true);
  assert.equal(t.plan(scene(13,9),menu),undefined);
});
test('No support from a repeated signature, a reset, mismatched step or collinear moves',()=>{
  for(const [x,y,c]of [[1,0,1],[1,1,2]]){
    const t=new MotionPrefix();
    t.observe(scene(0,0),1,scene(2,0),1);
    t.observe(scene(2,0),4,scene(x,y,c),2);
    assert.equal(t.choice,undefined);
  }
  const t=new MotionPrefix();
  t.observe(scene(0,0),1,scene(2,0),1);
  t.observe(scene(2,0),'reset',scene(0,0),2);
  t.observe(scene(0,0),4,scene(0,2),3);
  assert.equal(t.choice,undefined);
  t.observe(scene(0,2),4,scene(0,3),4);
  t.observe(scene(0,3),1,scene(2,3),5);
  assert.equal(t.choice,undefined);
});
test('A matching axis, missing body or spontaneous translation cannot count as both axes',()=>{
  const t=trainee();
  const a=trial(t,scene(13,5),2,{3:{q:null},4:{q:[13,5]}});
  assert(!a.crossed);
  const s=scene(15,7),q=at(s.objects[0].p,[-2,2]);
  const common=Object.fromEntries(menu.map(d=>[d,{q}]));
  const b=trial(t,s,3,common);
  assert.equal(b.counts[0],1);
  assert(!b.crossed);
  const r=assess({choice:t.choice,trials:[a,b]});
  assert(!r.replicated&&r.contradicted);
});
test('Reject off-grid origin, unexpected motion and counting a site twice',()=>{
  for(const off of [true,false]){
    const t=trainee(),a=trial(t,scene(13,5),2);
    const b=trial(t,scene(15,off?8:7),3,off?{}:{1:{q:[5,6]}});
    assert(a.crossed&&b.crossed);
    assert(!assess({choice:t.choice,trials:[a,b]}).replicated);
    assert.throws(()=>assess({choice:t.choice,trials:[a,a]}));
  }
});
