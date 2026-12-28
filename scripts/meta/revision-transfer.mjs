import {replay} from './method-controller.mjs';
import {controller} from '../../src/gsa/controller.mjs';
import {fixture,commands} from './native-judge.mjs';
import {ReliabilityMemory} from '../../src/gsa/reliability-memory.mjs';
import {ReliableEpisode} from '../../src/gsa/reliable-episode.mjs';
import {run} from './method-trials.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const agent=(checkpoint,mode='investigate-reliable')=>controller(true,true,true,true,mode,undefined,checkpoint);
const original=JSON.parse(readFileSync('docs/meta/M17.json'));
const acquisitions=[];
for(const [level,direction,count] of [[1,1,4],[1,4,4],[5,4,5]]){
  const first=commands[direction-1];
  const old=original.find(t=>t.code==='SS05'&&t.level===level&&t.first===first);
  const a=agent(old.checkpoint);
  const trace=await replay(a,old,count),snapshot=a.methodCheckpoint();
  const final=trace.steps.at(-1);
  assert.equal(final.status,'attribution-revised');
  assert.deepEqual(final.centre,final.after);
  assert.deepEqual(final.centre,trace.start);
  assert.deepEqual(snapshot.records[0],old.checkpoint.records[0]);
  const restored=new ReliabilityMemory(snapshot);
  assert.equal(restored.rating(snapshot.records[0]).role,'withdrawn');
  assert.equal(restored.rating(snapshot.records[1]).role,'contrasted');
  acquisitions.push({trace,snapshot});
}
const {trace,snapshot}=acquisitions[0];
const unlinked=new ReliableEpisode(undefined,{link:false});
run(await fixture(trace.code,trace.level-1),trace.first,unlinked);
const partial=unlinked.memory.checkpoint();
assert.deepEqual(partial.records,snapshot.records);
assert.equal(unlinked.memory.rules('no-source',true).length,1);
const raw={version:1,records:snapshot.records.slice(0,1)};
const cases=[];
for(const [code,level,direction] of [['SS02',7,2],['SS25',6,4],['SS16',5,4],['HDLE',7,3],['HDL2',7,2]]){
  const t={code,level,first:commands[direction-1]};
  const logs={};
  for(const [name,a] of Object.entries({prior:agent(raw,'investigate-analogy'),empty:agent(),
    unlinked:agent(partial),full:agent(snapshot)})){
    const trial=await replay(a,t,code==='HDL2'?3:2);
    assert.equal(trial.steps[0].command,t.first);
    logs[name]=trial.steps;
    if(name==='full'){
      assert.deepEqual(trial.steps[0].source,logs.prior[0].source);
      const answer=trial.steps.find(s=>s.centre);
      assert.deepEqual(answer?.centre,trial.start);
      assert.deepEqual(answer?.centre,answer?.after);
    }
  }
  cases.push({...t,logs});
  console.log(code,...Object.values(logs).map(log=>log.at(-1).status));
}
writeFileSync('docs/meta/M27.json',JSON.stringify({acquisitions,partial,cases})+'\n');
