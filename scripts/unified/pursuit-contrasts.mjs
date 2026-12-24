// OFFLINE. Reconstruct an intervention from a geometry, never from an
// action recording. Compare alternative explanations on fresh hosts.
import assert from 'node:assert/strict';
import {baseline,game,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {arena,readPursuit} from '../../src/gsa/pursuit-view.mjs';
import {motionFamilies,intercept,nextPursuit,pursuitKey} from '../../src/gsa/pursuit-search.mjs';
const code=process.argv[2],file=process.argv[3],g=baseline.find(t=>t.code===code);
const host=dispatcher(g.seed),limit=game.get(code).budgets[0];
const load=()=>host.send({type:'load',code,level:1}),trials=[];
try{
  const entry=await load(),m=arena(entry.frame);
  m.excluded=new Set();m.reaction=motionFamilies()[0];
  m.gripOrder=m.reaction.order;m.leaps=new Set();
  const forecasts=[0,1,2].map(mode=>intercept(m,m.state,limit,mode,30000));
  async function test(label,steps){
    const events=[];
    let s=await load(),v=m.state,won=false;
    assert(steps.length<=limit);
    for(const d of steps){
      const pred=nextPursuit(m,v,d)??v;
      s=await host.send({type:'action',actionId:d===5?5:m.axes[d-1]});
      won=s.levelsCompleted>entry.levelsCompleted;
      assert.equal(won,!pred.prey.length);
      v=won?undefined:readPursuit(m,s.frame);
      events.push({d,pred,v,won,frame:digest(s.frame)});
      if(!won)assert.equal(pursuitKey(v),pursuitKey(pred),label+' '+events.length);
    }
    trials.push({label,events,won});
    return {v,won};
  }
  const direct=forecasts[1].steps,grasp=forecasts[2].steps;
  const t=grasp.indexOf(5),prefix=grasp.slice(0,t),d=grasp[t+1];
  assert(t>0);
  const poses=[];
  for(const seq of [[],[5],[5,5]]){
    const {v}=await test('withdraw after '+seq.length+' toggles',[...prefix,...seq,d]);
    poses.push(v);
  }
  assert.deepEqual(poses[0].blocks,poses[2].blocks);
  assert.notDeepEqual(poses[0].blocks,poses[1].blocks);
  assert(poses.every(v=>v.p===poses[0].p));
  const afterPickup=trials[1].events[t];
  assert.notDeepEqual(afterPickup.v.prey,trials[1].events[t-1].v.prey);
  const stopped=m.adj[m.state.p].findIndex(q=>q===-1);
  assert(stopped>0);
  const stationary=await test('failed movement',[stopped]);
  assert.deepEqual(stationary.v,m.state);
  assert((await test('no grip',direct)).won);
  assert((await test('grip allowed',grasp)).won);
  console.log(forecasts.map(t=>[t.expanded,t.steps?.length]),trials.map(t=>[t.label,t.events.length,t.won]));
  if(file)save(file,{code,autonomous:false,initial:digest(entry.frame),forecasts,trials});
}finally{host.close()}
