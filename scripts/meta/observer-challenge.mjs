import {inventory} from './observer-design.mjs';
import {ObserverMethod,investigate} from '../../src/gsa/observer-method.mjs';
import {ObservationEpisode} from '../../src/gsa/observation-episode.mjs';
import {PrincipleMemory} from '../../src/gsa/principle-episode.mjs';
import {run} from './method-trials.mjs';
import {make,path} from './criteria.mjs';
import {save} from './principles.mjs';
import prior from '../../docs/meta/M61-checkpoint.json' with {type:'json'};
import M63 from '../../docs/meta/M63.json' with {type:'json'};
import pool from '../../docs/meta/M65-pool.json' with {type:'json'};
import assert from 'node:assert/strict';

export const initial={version:1,parent:prior.observations,seed:M63.events,events:[]};
export const pack=observer=>({version:7,methods:prior.methods,observer});
export const play=(t,create,lab)=>run(create,t.first,new ObservationEpisode(new PrincipleMemory(prior.methods,lab)));
export async function challenge(pool,seed){
  const {opportunities,excluded}=await inventory(pool);
  const snapshot={...initial,seed};
  const labs=Object.fromEntries(['winner','simple','usual','alternative'].map(mode=>
    [mode,new ObserverMethod(snapshot,{mode})]));
  const rows={};
  const result=await investigate(seed,opportunities,async(source,mode)=>{
    const t=pool.find(e=>e.source===source);
    const trace=play(t,await make(t),labs[mode]);
    const decision=trace.steps[1].decision;
    assert.equal(decision.source,source);
    const row=rows[source]??={};
    row[mode]={score:trace.score,path:path(trace),decision:decision.method,positions:trace.steps.map(s=>s.after)};
    return path(trace);
  });
  const {proposal,agenda,events,review}=result;
  const observer={...snapshot,events};
  const lab=new ObserverMethod(observer);
  assert.deepEqual(lab.checkpoint(),observer);
  assert.equal(lab.state().phase,review.phase);
  const scores={};
  for(const row of Object.values(rows))for(const [mode,t] of Object.entries(row)){
    const sum=scores[mode]??={correct:0,open:0,wrong:0,actions:0};
    for(const k of Object.keys(sum))sum[k]+=t.score[k];
  }
  console.table(scores);
  console.log('excluded',excluded.length,'review',review);
  return {agenda,events,excluded,rows,review,scores,observer,proposal};
}
if(process.argv.includes('--compare-methods')){
  const {observer,proposal,...result}=await challenge(pool.cases,M63.events);
  save('M65',result);
  save('M65-checkpoint',pack(observer));
}
