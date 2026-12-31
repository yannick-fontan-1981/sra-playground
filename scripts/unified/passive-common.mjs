// The two hashes close on opposite sides of the action boundary.
// Historical decision and question signatures are tested independently.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {passiveModel} from '../../src/gsa/knowledge/common/observer.mjs';
import {version} from '../../src/gsa/knowledge/common/knowledge.mjs';
import {digest} from './harness.mjs';
import {runAdmissions} from './open-batches.mjs';
import {observe} from './watch-intact.mjs';
import {intact} from './intact-seals.mjs';

export function passiveReceipt({forget=false}={}){
  const reader=passiveModel({forget});
  const events=[],times=[];
  let previous,record,elapsed,committed;
  function cost(fn){
    const start=performance.now();
    try{return fn()}finally{
      elapsed+=performance.now()-start;
      times[times.length-1]=Math.round(elapsed*1000)/1000;
    }
  }
  const learner={
    consider(input){
      elapsed=0;times.push(0);
      assert.equal(cost(()=>reader.consider(input)),undefined);
      previous=reader.read();
      record={before:digest(previous),branches:previous.branches,
        image:digest([input.frame,input.menu,input.remaining])};
      events.push(record);
    },
    commit(command){
      const q=cost(()=>reader.commit(command));
      record.action=digest(command);
      record.prediction=q.forecast;
      record.alternatives=q.alternatives;
      committed=digest([record.before,q]);
      record.seal=committed;
      return q;
    },
    receive(input){
      const observation=cost(()=>reader.receive(input)),now=reader.read();
      assert.equal(digest(previous),record.before);
      assert.equal(committed,digest([record.before,{command:observation.actual,
        forecast:record.prediction,alternatives:record.alternatives}]));
      record.after=digest(now);
      record.credit=input.credit;
      record.comparison=observation.comparison;
      record.measurement=observation.measurement;
      record.revised=observation.revision.length;
      return observation;
    },
    boundary(change){
      if(change?.host){
        if(!record||record.after)events.push({host:change.host});
        else record.host=change.host;
      }
      previous=record=committed=undefined;
      reader.boundary(change);
    }
  };
  function report(){
    const data={version,events:events.length,
      before:digest(events.map(t=>t.before)),forecasts:digest(events.map(t=>t.seal)),
      after:digest(events.map(t=>t.after)),all:digest(events),
      peak:events.reduce((m,t)=>Math.max(m,t.branches??0),0)};
    assert(data.peak<=32);
    return {data,events,times};
  }
  return {learner,report};
}

export const shadow=(_,code)=>observe(code,passiveReceipt);
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runAdmissions(import.meta.url,['passive'],shadow,{version,intact});
