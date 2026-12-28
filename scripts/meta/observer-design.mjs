import {survey} from './observation-challenge.mjs';
import {init} from './observations.mjs';
import {save} from './principles.mjs';
import {ObservationLab} from '../../src/gsa/observation-lab.mjs';
import {capture} from '../../src/gsa/observer-program.mjs';
import {evidence,design} from '../../src/gsa/observer-study.mjs';
import M57 from '../../docs/meta/M57.json' with {type:'json'};
import M60 from '../../docs/meta/M60.json' with {type:'json'};
import seed from '../../docs/meta/M61-checkpoint.json' with {type:'json'};
import assert from 'node:assert/strict';

const base=new ObservationLab(seed.observations);
export async function readStart(t){
  const reading=await survey(t,init,context=>{
    const decision=base.inspect(t.source,t.facts,context);
    const {reading,condition}=decision.observation.refinement;
    return {source:t.source,old:[reading,condition],strategy:decision.strategy,tape:capture(context)};
  });
  return reading.detail;
}
export async function inventory(pool){
  const opportunities=[],excluded=[];
  for(const t of pool){
    const row=await readStart(t);
    if(row.strategy==='usual')opportunities.push(row);
    else excluded.push(row.source);
  }
  return {opportunities,excluded};
}
if(process.argv.includes('--design')){
  const pool=[...M57.rows,...M60.rows];
  const {opportunities,excluded}=await inventory(pool);
  const events=opportunities.map(row=>{
    const {arms}=pool.find(t=>t.source===row.source);
    assert.deepEqual(arms.usual.path[0],arms.alternative.path[0]);
    return evidence({...row,usual:arms.usual.path.slice(1),alternative:arms.alternative.path.slice(1)});
  });
  const proposal=design(events);
  save('M63',{events,excluded,diagnosis:proposal.diagnosis});
  save('M64',proposal);
  const {diagnosis:d,search:s}=proposal;
  console.log(d.cases,d.missed,d.protected,d.conflicts.length,s?.partitions,s?.evaluated,
    JSON.stringify(s?.simple),JSON.stringify(s?.winner));
}
