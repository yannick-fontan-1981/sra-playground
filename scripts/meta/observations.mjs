import {make,path} from './criteria.mjs';
import {save} from './principles.mjs';
import {run} from './method-trials.mjs';
import {ObservationMemory,ObservationEpisode} from '../../src/gsa/observation-episode.mjs';
import {ObservationLab} from '../../src/gsa/observation-lab.mjs';
import M48 from '../../docs/meta/M48-checkpoint.json' with {type:'json'};
import M47 from '../../docs/meta/M47.json' with {type:'json'};
import assert from 'node:assert/strict';

export const init={version:1,criteria:M48.criteria,events:[]};
export const checkpoint=observations=>({version:6,methods:M48.methods,observations});
export const play=(create,t,data,mode)=>run(create,t.first,
  new ObservationEpisode(new ObservationMemory(checkpoint(data),{mode})));
export const project=t=>t.steps.find(s=>s.decision)?.decision;
export function compare(usual,alternative){
  const {source,facts,view}=project(usual);
  const right=project(alternative);
  const i=usual.steps.findIndex(s=>s.decision);
  assert.deepEqual(path(usual).slice(0,i),path(alternative).slice(0,i));
  assert.equal(right.source,source);
  assert.deepEqual(right.facts,facts);
  assert.deepEqual(right.view,view);
  return {source,facts,view,usual:path(usual).slice(i),alternative:path(alternative).slice(i)};
}
if(process.argv.includes('--observe')){
  const lab=new ObservationLab(init);
  const rows=[];
  for(const t of M47.changes){
    const create=await make(t);
    const usual=play(create,t,init,'usual'),alternative=play(create,t,init,'alternative');
    assert.deepEqual(path(usual),t.arms.revised.path);
    const event=compare(usual,alternative);
    assert.equal(event.source,t.fork);
    const review=lab.record(event);
    const {code,level,first,prefix}=t;
    rows.push({code,level,first,prefix,event,review,usual:usual.score,alternative:alternative.score});
    console.log(code,level,prefix.join(''),usual.score.correct,alternative.score.correct,review.after.phase);
  }
  const audit=lab.audit();
  console.log(lab.state(),audit.pairs.length,audit.candidates.length);
  save('M49',{rows,pairs:audit.pairs});
  save('M50',{audit,final:lab.checkpoint(),state:lab.state()});
}
