import {fixture,commands} from './native-judge.mjs';
import {run} from './method-trials.mjs';
import {replay} from './method-controller.mjs';
import {controller} from '../../src/gsa/controller.mjs';
import {ConditionalMemory,ConditionalEpisode} from '../../src/gsa/conditional-episode.mjs';
import {ReliableEpisode} from '../../src/gsa/reliable-episode.mjs';
import {ReliabilityMemory} from '../../src/gsa/reliability-memory.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const read=f=>JSON.parse(readFileSync('docs/meta/'+f+'.json'));
const {snapshot}=read('M27').acquisitions[0];
const prior=read('M28');
const held=process.argv.includes('--held');
const refs=held?[2,4,6,8,10,12,14,16].flatMap(i=>commands.map(first=>({
  code:'SS'+String(i).padStart(2,'0'),level:8,first}))):prior.rows;
const rows=[],totals={},replays=[];
const sequence=(code,direction)=>({code,first:commands[direction-1],level:8});
const agent=(state,mode='calibrated')=>controller(true,true,true,true,'investigate-'+mode,undefined,state);
for(const {code,level,first,trials} of refs){
  const create=await fixture(code,level-1);
  const base=trials?.revised??run(create,first,new ReliableEpisode(new ReliabilityMemory(snapshot)));
  const calibrated=run(create,first,new ConditionalEpisode(new ConditionalMemory(snapshot)));
  const ref={code,level,first};
  assert.deepEqual(base.start,calibrated.start);
  assert.equal(base.steps[0].source,calibrated.steps[0].source);
  rows.push({...ref,base,calibrated});
  if(calibrated.score.actions!==base.score.actions||calibrated.score.correct!==base.score.correct||
     (trials&&base.score.correct!==trials.baseline.score.correct)){
    const controls={reliable:base,calibrated};
    if(trials)controls.analogy=trials.prior;
    for(const [mode,expected] of Object.entries(controls)){
      const input=mode==='analogy'?{version:1,records:snapshot.records.slice(0,1)}:snapshot;
      const trace=await replay(agent(input,mode),ref,expected.steps.length);
      const matched=['source','after','command','status'].every(k=>
        JSON.stringify(trace.steps.map(s=>s[k]))===JSON.stringify(expected.steps.map(s=>s[k])));
      replays.push({mode,trace,matched});
      if(!matched)console.log('divergence',code,first,mode,trace.steps.map(s=>[s.command,s.status]));
    }
  }
}
for(const k of ['base','calibrated']){
  const scores=rows.map(t=>t[k].score);
  totals[k]=Object.fromEntries(Object.keys(scores[0]).map(name=>[name,scores.reduce((n,s)=>n+s[name],0)]));
  totals[k].lost=rows.filter(t=>t.base.score.correct&&!t[k].score.correct).length;
  totals[k].local=rows.filter(t=>t[k].steps.some(s=>s.status==='local-response-supported')).length;
}
const stream={};
if(!held)for(const mode of ['reliable','calibrated']){
  let state=snapshot;
  stream[mode]=[];
  for(const target of [sequence('SS03',4),sequence('SS09',4),sequence('SS13',2)]){
    const a=agent(JSON.parse(JSON.stringify(state)),mode);
    const trace=await replay(a,target,mode==='calibrated'&&target.code!=='SS09'?4:2);
    if(mode==='calibrated'){
      assert.equal(trace.steps.at(-1).status,target.code==='SS09'?'method-supported':'local-response-supported');
      assert.deepEqual(trace.steps.at(-1).after,trace.steps.at(-1).centre);
      if(target.code==='SS13')assert.equal(trace.steps[1].offer.transfer.alternative.question.id,'C13');
    }
    state=a.methodCheckpoint();
    stream[mode].push({trace,state});
    console.log(mode,target.code,trace.steps.map(s=>s.status).join('/'));
  }
}
console.log(totals,'matches',replays.filter(t=>t.matched).length,'/',replays.length);
writeFileSync('docs/meta/'+(held?'M30':'M29')+'.json',JSON.stringify({totals,rows,replays,stream})+'\n');
