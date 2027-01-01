// Native examiner. The child commits before this process invokes the
// environment. The child cannot access archives or the environment.
import assert from 'node:assert/strict';
import {dispatcher} from '../../hid/native.mjs';
import {game,baseline,check,digest} from '../harness.mjs';
import {openCode} from '../discovery-roster.mjs';
import {reportCost} from '../reconstruct.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {replay} from '../replay.mjs';
import {start} from './room.mjs';

const expose=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
export function audit(row){
  openCode(row.code);
  const {steps,events,times,session}=check(row);
  assert.equal(row.seal,digest(events));
  assert.equal(events.length,times.length);
  assert.equal(steps.length+Number(row.stopped==='abstention'),events.length);
  const totals=session.state.counts;
  assert.equal(totals.opportunities,events.length);
  assert.equal(totals.committed,steps.length);
  assert.equal(totals.selected,steps.length);
  assert.equal(totals.observed,steps.length);
  assert.equal(totals.outsider,0);
  assert.equal(totals.credits,row.won);
  let budget=initialEffort();
  for(const [i,e]of events.entries()){
    assert.deepEqual(e.before,budget);
    budget=reportCost(e).left;
    if(!steps[i]){
      assert(!e.applied&&!e.review&&e.proof.lack&&!e.proof.command);
      continue;
    }
    const {action:d,point,level}=steps[i];
    const command={d,...point&&{p:[point.x,point.y]}};
    assert.deepEqual(e.proof.command,command);
    assert.deepEqual(e.applied.actual,command);
    assert.deepEqual(e.review.actual,command);
    assert.deepEqual(e.applied.forecasts,e.proof.forecasts);
    assert.equal(row.promises[i].prior,digest([e.before,e.proof,e.applied]));
    assert.equal(!!e.review.credit,(steps[i+1]?.level??row.won+1)>level);
    if(e.review.credit)budget=initialEffort();
  }
  assert.equal(row.promises.length,steps.length);
  assert.equal(row.proof.hash,row.hash);
  assert.equal(row.proof.count,steps.length);
  return row;
}

export async function trial(code,bundle,options){
  openCode(code);
  const {levels,budgets}=game.get(code);
  const {seed,opening}=baseline.find(t=>t.code===code);
  const reader=await start(bundle,options);
  const engine=dispatcher(seed);
  const steps=[],cost=[0],events=[],times=[],promises=[];
  let row,recordingMs=0,stopped='end';
  try{
    let b=expose(await engine.send({type:'load',code,level:1}));
    assert.equal(digest(b),opening);
    function record({event,timing,recordingMs:ms}){
      events.push(event);times.push(timing);recordingMs+=ms;
    }
    while(b.state==='NOT_FINISHED'){
      const remaining=budgets[b.level-1]-cost.at(-1);
      if(remaining<1){stopped='budget';break}
      const {frame,availableActionIds:menu}=b;
      const {result:q}=await reader.send({input:{frame,menu,remaining}});
      if(!q.command){
        stopped='abstention';record(q);break;
      }
      const {d,p}=q.command;
      assert(menu.includes(d));
      assert.equal(d===6,!!p);
      const point=p&&{x:p[0],y:p[1]};
      promises.push({prior:q.prior,commitment:q.commitment});
      const result=expose(await engine.send({type:'action',actionId:d,...point&&{data:point}}));
      const credit=result.levelsCompleted>b.levelsCompleted;
      const feedback=credit?{credit}:{credit,frame:result.frame,menu:result.availableActionIds};
      const {result:response}=await reader.send({feedback});
      assert.equal(response.commitment,q.commitment);
      assert.equal(digest([response.event.before,response.event.proof,response.event.applied]),q.prior);
      record(response);
      steps.push({level:b.level,action:d,...point&&{point},
        changed:digest(frame)!==digest(result.frame),after:digest(result)});
      cost[cost.length-1]++;
      if(credit&&result.levelsCompleted<levels)cost.push(0);
      b=result;
    }
    const session=await reader.finish();
    row=check({code,levels,view:'native',policy:'factoredcontinuous',seed,opening,
      state:b.state,finished:b.state==='WIN',won:b.levelsCompleted,cost,steps,hash:digest(steps),
      mode:'solo',fresh:false,resetBoth:false,stopped,session,events,times,recordingMs,promises,
      seal:digest(events),linkage:bundle.manifest.graph,room:bundle.manifest.seal});
  }finally{
    reader.abort();engine.close();
  }
  const proof=await replay(row);
  return audit({...row,proof});
}
