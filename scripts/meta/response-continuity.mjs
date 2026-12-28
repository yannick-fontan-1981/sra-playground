import {controller} from '../../src/gsa/controller.mjs';
import {ResponseMemory} from '../../src/gsa/response-episode.mjs';
import {ObserverMemory} from '../../src/gsa/observer-method.mjs';
import {ObservationEpisode} from '../../src/gsa/observation-episode.mjs';
import {run} from './method-trials.mjs';
import {make,path} from './criteria.mjs';
import {play} from './response-learning.mjs';
import {replay} from './method-controller.mjs';
import {save} from './principles.mjs';
import base from '../../docs/meta/M72-checkpoint.json' with {type:'json'};
import turn from '../../docs/meta/M78-checkpoint.json' with {type:'json'};
import both from '../../docs/meta/M81-checkpoint.json' with {type:'json'};
import assert from 'node:assert/strict';

const groups=[];
for(const n of [87,83,86]){
  const pool=(await import('../../docs/meta/M'+n+'-pool.json',{with:{type:'json'}})).default;
  const totals={},rows=[];
  for(const [name,input] of Object.entries({base,turn,both})){
    const previous=name==='base';
    const mode=previous?'investigate-observers':'investigate-responses';
    const memory=previous?new ObserverMemory(input):new ResponseMemory(input);
    const agent=controller(true,true,true,true,mode,undefined,input);
    const sum=totals[name]={correct:0,wrong:0,open:0,actions:0};
    for(const t of pool.cases){
      const create=await make(t);
      const expected=previous?run(create,t.first,new ObservationEpisode(memory)):play(create,t,memory);
      const trace=await replay(agent,t,expected.steps.length);
      assert.deepEqual(path(trace),path(expected));
      assert.deepEqual(trace.steps.map(s=>s.after),expected.steps.map(s=>s.after));
      const last=trace.steps.at(-1);
      if(last.centre)assert.deepEqual(last.centre,last.after);
      const summary=memory.lab.state();
      rows.push({source:t.source,name,terminal:last.status,score:expected.score,parent:summary.phase});
      for(const k of ['correct','wrong','open','actions'])sum[k]+=expected.score[k];
    }
    const saved=agent.methodCheckpoint();
    assert.deepEqual(saved,memory.checkpoint());
    assert.deepEqual(controller(true,true,true,true,mode,undefined,saved).methodCheckpoint(),saved);
    console.log(n,name,sum);
  }
  groups.push({n,totals,rows});
}
save('M89',{groups});
