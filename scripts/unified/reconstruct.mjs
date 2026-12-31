// Native comparisons. The learner sees only a copy of each public event,
// never the roster, the incumbent, a trace or an experimental label.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {play} from './continuous-play.mjs';
import {playback} from './coexistence.mjs';
import {runAdmissions} from './open-batches.mjs';
import {openCode} from './discovery-roster.mjs';
import {digest,check} from './harness.mjs';
import {detached} from './detached-model.mjs';
import {createCommon} from '../../src/gsa/knowledge/common/model.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';

export const arms=Object.freeze({
  model:{},direct:{direct:true},information:{policy:'information'},first:{policy:'first'},
  unlinked:{policy:'unlinked'},uncued:{policy:'uncued'},early:{policy:'early'},
  trail:{without:['persistent-mark']},relation:{without:['associated-release']},
  neither:{without:['persistent-mark','associated-release']},
  permuted:{invert:true,repeat:true,reverseOptions:true,reverseSensors:true}
});
const compact=x=>JSON.parse(JSON.stringify(x));
const timed=(durations,k,fn)=>{
  const t=performance.now();
  try{return fn()}finally{durations[k]+=performance.now()-t}
};
export function reportCost(e){
  const {proof:p,applied:a,review:r,before}=e;
  let balance=before,previous=0;
  for(const {cost}of [p,a,r].filter(Boolean)){
    assert(Object.hasOwn(cost,'branches')&&Number.isSafeInteger(cost.branches));
    assert(previous<=cost.branches&&cost.branches<=32);
    previous=cost.branches;
    assert.deepEqual(Object.keys(cost.left),Object.keys(before));
    for(const [key,value]of Object.entries(cost.left)){
      assert(Number.isSafeInteger(value)&&value>=0&&balance[key]>=value);
      assert.equal(value+cost.spent[key],before[key]);
    }
    balance=cost.left;
  }
  return r?.cost??a?.cost??p.cost;
}
export function history(factory,settings){
  const model=factory(settings),events=[],times=[];
  let duration,ms=0;
  function finish(){
    const start=performance.now();
    const {usage,...entry}=model.trace();
    const r=compact(entry);
    const prev=events.at(-1);
    assert.deepEqual(r.before,!prev||prev.review?.credit?initialEffort():reportCost(prev).left);
    reportCost(r);
    if(r.applied){
      assert.deepEqual(r.applied.actual,r.proof.command);
      assert.deepEqual(r.review.actual,r.proof.command);
      assert.deepEqual(r.applied.forecasts,r.proof.forecasts);
    }else assert(r.proof.lack&&!r.proof.command);
    events.push(r);
    times.push({...duration,inside:usage});
    ms+=performance.now()-start;
  }
  const learner={
    consider(input){
      duration={consider:0,commit:0,receive:0};
      const answer=timed(duration,'consider',()=>model.consider(input));
      if(!answer)finish();
      return answer;
    },
    commit(input){return timed(duration,'commit',()=>model.commit(input))},
    receive(input){
      const answer=timed(duration,'receive',()=>model.receive(input));
      finish();
      return answer;
    },
    boundary(input){model.boundary(input)}
  };
  return {learner,report:()=>({events,times,recordingMs:ms})};
}
export async function execute(arm,code){
  openCode(code);
  assert(Object.hasOwn(arms,arm));
  const {createCommon:stripped,receipt}=await detached();
  const branch=arms[arm];
  // The actual autonomous run has the old choices removed from the
  // imported code. Check all public outputs again with ordinary linkage.
  return executeCycle(code,branch,stripped,createCommon,digest(receipt));
}
export async function executeCycle(code,branch,first,second,linkage){
  openCode(code);
  const tracker=history(first,branch);
  const {decisions,terminal,ordinary,...row}=await play(code,{mode:'solo',retain:false,factory:()=>tracker.learner});
  assert.equal(row.hash,row.proof.hash);assert.equal(row.proof.count,row.steps.length);
  const {events,times,recordingMs}=tracker.report();
  const seal=digest(events);
  const control=history(second,branch);
  if(row.steps.length){
    assert.deepEqual(await playback(row,control.learner),row.proof);
  }else{
    const repeat=await play(code,{mode:'solo',retain:false,factory:()=>control.learner});
    assert.equal(row.hash,repeat.hash);
    assert.equal(row.stopped,repeat.stopped);
  }
  const repeated=control.report().events;
  assert.equal(seal,digest(repeated));
  assert.equal(events.length,row.steps.length+Number(row.stopped==='abstention'));
  return {...check(row),events,times,recordingMs,seal,linkage};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runAdmissions(import.meta.url,Object.keys(arms),execute,{arms,linkage:digest((await detached()).receipt)});
