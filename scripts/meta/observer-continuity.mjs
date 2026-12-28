import assert from 'node:assert/strict';
import {ObservationEpisode,ObservationMemory} from '../../src/gsa/observation-episode.mjs';
import {ObserverMemory} from '../../src/gsa/observer-method.mjs';
import {controller} from '../../src/gsa/controller.mjs';
import {run} from './method-trials.mjs';
import {replay} from './method-controller.mjs';
import {make,path} from './criteria.mjs';
import {save} from './principles.mjs';
import base from '../../docs/meta/M61-checkpoint.json' with {type:'json'};
import simple from '../../docs/meta/M69-checkpoint.json' with {type:'json'};
import conditional from '../../docs/meta/M72-checkpoint.json' with {type:'json'};
import pool from '../../docs/meta/M75-pool.json' with {type:'json'};

// Preserve both the procedure library and the observation journal. Only
// the game itself and episode-local state restart between preparations.
const rows=[],totals={};
for(const [name,snapshot] of Object.entries({base,simple,conditional})){
  const previous=name==='base';
  const mode=previous?'investigate-observations':'investigate-observers';
  const memory=previous?new ObservationMemory(snapshot):new ObserverMemory(snapshot);
  const agent=controller(true,true,true,true,mode,undefined,snapshot);
  const sum=totals[name]={correct:0,wrong:0,open:0,actions:0,interventions:0};
  for(const t of pool.cases){
    const episode=new ObservationEpisode(memory);
    const result=run(await make(t),t.first,episode);
    const trace=await replay(agent,t,result.steps.length);
    assert.deepEqual(path(trace),path(result));
    assert.deepEqual(trace.steps.map(s=>s.after),result.steps.map(s=>s.after));
    assert.deepEqual(agent.methodCheckpoint(),memory.checkpoint());
    for(const k of ['correct','wrong','open','actions'])sum[k]+=result.score[k];
    const method=result.steps.find(s=>s.decision)?.decision.method;
    if(method?.switchRoute)sum.interventions++;
    rows.push({name,source:t.source,path:path(trace),score:result.score,method,
      suspended:memory.lab.state().phase==='suspended'});
  }
  const saved=agent.methodCheckpoint();
  const restored=controller(true,true,true,true,mode,undefined,saved);
  assert.deepEqual(restored.methodCheckpoint(),saved);
  sum.final=memory.lab.state().phase;
  console.log(name,sum);
}
save('M76',{totals,rows});
