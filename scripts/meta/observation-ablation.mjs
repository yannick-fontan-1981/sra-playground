import {ObservationLab} from '../../src/gsa/observation-lab.mjs';
import {ObservationEpisode} from '../../src/gsa/observation-episode.mjs';
import {PrincipleMemory} from '../../src/gsa/principle-episode.mjs';
import {run} from './method-trials.mjs';
import {make,path} from './criteria.mjs';
import {project} from './observations.mjs';
import {save} from './principles.mjs';
import M60 from '../../docs/meta/M60.json' with {type:'json'};
import M61 from '../../docs/meta/M61-checkpoint.json' with {type:'json'};
import M57 from '../../docs/meta/M57.json' with {type:'json'};
import M49 from '../../docs/meta/M49.json' with {type:'json'};
import assert from 'node:assert/strict';

// Mask a measurement only in the decision. Verification and the private
// judge still see exactly the same observations and transitions.
const {cell,sample}=new ObservationLab(M61.observations).focus().winner.rule;
const masks={retained:undefined,blind:{cell,sample},placebo:{cell,sample:(sample+1)%8}};
const labs=Object.fromEntries(Object.entries(masks).map(([k,mask])=>[k,new ObservationLab(M61.observations,{mask})]));
const rows=[],totals={};
for(const t of M60.rows){
  const create=await make(t);
  const arms={};
  for(const [name,lab] of Object.entries(labs)){
    const result=run(create,t.first,new ObservationEpisode(new PrincipleMemory(M61.methods,lab)));
    const d=project(result);
    assert.equal(d.source,t.source);
    assert.deepEqual(path(result),t.arms[name==='blind'?'withdraw':'probe'].path);
    const sum=totals[name]??={correct:0,wrong:0,open:0,actions:0};
    for(const k of Object.keys(sum))sum[k]+=result.score[k];
    arms[name]={path:path(result),evidence:d.observation.refinement};
  }
  if(t.targeted)rows.push({source:t.source,arms});
}
const returns=[];
for(const t of [...M49.rows.filter(t=>t.usual.open),...M57.rows.filter(t=>t.targeted)]){
  const trace=run(await make(t),t.first,new ObservationEpisode(new PrincipleMemory(M61.methods,labs.retained)));
  const d=project(trace);
  returns.push({source:d.source,strategy:d.strategy,score:trace.score,path:path(trace)});
}
console.log(totals,returns.map(r=>[r.strategy,r.score.correct]));
save('M62',{masks,totals,rows,returns});
