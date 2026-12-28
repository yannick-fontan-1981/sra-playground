import {opening,save} from './principles.mjs';
import {run} from './method-trials.mjs';
import {PrincipleMemory,PrincipleEpisode} from '../../src/gsa/principle-episode.mjs';
import {PrincipleLab} from '../../src/gsa/principle-lab.mjs';
import {CriterionLab} from '../../src/gsa/criterion-lab.mjs';
import {applies} from '../../src/gsa/criterion-search.mjs';
import M33 from '../../docs/meta/M33.json' with {type:'json'};
import M36 from '../../docs/meta/M36.json' with {type:'json'};
import assert from 'node:assert/strict';

export const seed=M33.final;
export const init={version:2,seed:seed.principles,events:[]};
export const make=t=>opening(t.code,t.level,t.prefix);
export const execute=(create,t,lab)=>run(create,t.first,new PrincipleEpisode(new PrincipleMemory(seed.methods,lab)));
export const fixed=snapshot=>new PrincipleLab(snapshot,{frozen:true});
export function substitute(rule){
  const parent=fixed(seed.principles);
  return {decide(source,facts){
    const ticket=parent.decide(source,facts);
    const experiment=applies(rule,facts);
    return {...ticket,experiment,eligible:experiment,rule,plan:experiment?rule.plan:['inverse'],
      forecast:experiment?'independent round trip':'restore'};
  },observe(ticket,{refs}){return {stored:false,refs};}};
}
export const path=t=>t.steps.map(({source,command,status})=>({source,command,status}));
export const runner=cases=>async(source,rule)=>{
  const t=cases.find(r=>r.source===source);
  const trace=execute(await make(t),t,substitute(rule));
  return trace.steps.map(({source,stage,command,status,decision,comparison})=>({source,stage,command,status,refs:comparison?.review.refs,
    decision:decision&&{experiment:decision.experiment,facts:decision.facts}}));
};
if(process.argv.includes('--discover')){
  const opportunities=M36.cases.map(({source,facts})=>({source,facts}));
  const study=[];
  let lab=new CriterionLab(init);
  for(;;){
    const step=await lab.investigate(opportunities,runner(M36.cases));
    if(!step)break;
    const {review}=step;
    study.push(step);
    console.log(review.result,review.change,lab.state().required);
    if(review.change==='propose'){
      save('M41',{study,options:lab.audit(),ranking:lab.substitute(lab.state().candidate.criteria)});
    }
    lab=new CriterionLab(JSON.parse(JSON.stringify(lab.checkpoint())));
    assert.deepEqual(review.state,lab.state());
    if(review.change==='adopt')break;
  }
  console.log(lab.state());
  save('M42',{study,final:lab.checkpoint(),state:lab.state()});
}
