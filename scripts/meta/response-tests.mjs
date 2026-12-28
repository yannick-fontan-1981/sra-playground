import assert from 'node:assert/strict';
import {ResponseMemory} from '../../src/gsa/response-episode.mjs';
import {PrincipleMemory} from '../../src/gsa/principle-episode.mjs';
import {ObservationEpisode} from '../../src/gsa/observation-episode.mjs';
import {controller} from '../../src/gsa/controller.mjs';
import {make,path} from './criteria.mjs';
import {replay} from './method-controller.mjs';
import {run} from './method-trials.mjs';
import {save} from './principles.mjs';
import {play,compact} from './response-learning.mjs';
import previous from '../../docs/meta/M72-checkpoint.json' with {type:'json'};
import snapshot from '../../docs/meta/M78-checkpoint.json' with {type:'json'};
import M77 from '../../docs/meta/M77.json' with {type:'json'};
import M78 from '../../docs/meta/M78.json' with {type:'json'};

const blank=()=>({correct:0,wrong:0,open:0,actions:0});
export async function evaluate(cases,snap=snapshot){
  const memory=new ResponseMemory(snap,{frozen:true});
  const totals={base:blank(),active:blank(),offered:0,gained:0,lost:0};
  const rows=[],changes=[];
  for(const t of cases){
    const create=await make(t);
    // Reset method memory between starts. Only the observer is shared and frozen.
    const fresh=()=>new PrincipleMemory(snap.methods,memory.lab);
    const base=run(create,t.first,new ObservationEpisode(fresh()));
    const live=fresh();
    live.policy=()=>memory.policy();
    live.learnResponse=()=>{};
    live.registration=()=>memory.registration();
    live.register=()=>{};
    const active=play(create,t,live);
    assert.equal(base.steps[1].source,t.source);
    const i=active.steps.findIndex(s=>s.response);
    if(i<0)assert.deepEqual(path(active),path(base));
    else{
      assert.deepEqual(path(active).slice(0,i),path(base).slice(0,i));
      assert.equal(base.steps[i].command,active.steps[i].command);
      assert.ok(['local-unverified','follow-unverified'].includes(base.steps[i].status));
      totals.offered++;
      changes.push({t,base:compact(base),active:compact(active)});
    }
    for(const key of Object.keys(totals.base)){
      totals.base[key]+=base.score[key];
      totals.active[key]+=active.score[key];
    }
    totals.gained+=Number(!base.score.correct&&active.score.correct);
    totals.lost+=Number(base.score.correct&&!active.score.correct);
    rows.push({source:t.source,code:t.code,level:t.level,status:active.steps.at(-1).status,
      base:base.steps.at(-1).status,correct:active.score.correct,actions:active.score.actions});
  }
  console.log(totals);
  return {totals,rows,changes};
}
export async function check(changes,snap=snapshot){
  const checks=[];
  for(const {t,base,active} of changes)for(const [mode,input,expected] of [
    ['investigate-observers',previous,base],['investigate-responses',snap,active]]){
    const agent=controller(true,true,true,true,mode,undefined,input);
    assert.deepEqual(agent.methodCheckpoint(),input);
    const trace=await replay(agent,t,expected.path.length);
    assert.deepEqual(path(trace),expected.path);
    assert.deepEqual(trace.steps.map(s=>s.after),expected.positions);
    const last=trace.steps.at(-1);
    if(last.status==='registration-supported')assert.deepEqual(last.centre,last.after);
    if(last.status==='response-supported'){
      assert.deepEqual(last.centre,last.after);
      for(const step of trace.steps.slice(2))assert.deepEqual(step.offer.response.forecast,step.response.observed.patch);
    }
    const output=agent.methodCheckpoint();
    assert.deepEqual(controller(true,true,true,true,mode,undefined,output).methodCheckpoint(),output);
    checks.push({source:t.source,mode,path:path(trace),centre:last.centre,after:last.after});
  }
  console.log('controller',checks.length);
  return checks;
}
if(process.argv.includes('--archive-responses')){
  const data=await evaluate([M77.study[0],...M78.study]);
  save('M79',{...data,checks:await check(data.changes)});
}
if(process.argv.includes('--response-pool')){
  const n=Number(process.argv.at(-1));
  if(![80,83,86,87].includes(n))throw Error('unknown pool');
  const {cases}=await import('../../docs/meta/M'+n+'-pool.json',{with:{type:'json'}}).then(m=>m.default);
  const known=new Set(snapshot.response.rows.map(e=>e.source));
  assert.ok(cases.every(e=>!known.has(e.source)));
  const snap=n===80?snapshot:(await import('../../docs/meta/M81-checkpoint.json',{with:{type:'json'}})).default;
  const data=await evaluate(cases,snap);
  save('M'+n,{...data,checks:await check(data.changes,snap)});
}
