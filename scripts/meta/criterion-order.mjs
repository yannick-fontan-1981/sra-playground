import {init,runner,seed} from './criteria.mjs';
import {CriterionLab} from '../../src/gsa/criterion-lab.mjs';
import {save} from './principles.mjs';
import M36 from '../../docs/meta/M36.json' with {type:'json'};
import M39 from '../../docs/meta/M39.json' with {type:'json'};
import assert from 'node:assert/strict';

// Delay one universe. No outcomes or target rules are passed to the selector.
const extra=M39.interventions.map(t=>{
  const {source,facts}=t.initial.steps.find(s=>s.decision).decision;
  const {code,level,prefix,first}=t;
  return {source,facts,code,level,prefix,first};
});
let lab=new CriterionLab(init);
const study=[];
for(const cases of [M36.cases.filter(t=>t.code!=='SS16'),M36.cases,[...M36.cases,...extra]]){
  const publicCases=cases.map(({source,facts})=>({source,facts}));
  for(;;){
    const step=await lab.investigate(publicCases,runner(cases));
    if(!step)break;
    const {review}=step;
    study.push(step);
    lab=new CriterionLab(JSON.parse(JSON.stringify(lab.checkpoint())));
    assert.deepEqual(review.state,lab.state());
    const s=lab.state();
    console.log(cases.find(t=>t.source===step.choice.source).code,review.result,review.change,s.phase,s.criteria,s.required);
    if(review.change==='adopt')break;
  }
}
save('M43',{study,final:lab.checkpoint(),state:lab.state()});
assert.equal(lab.state().phase,'adopted');
save('M43-checkpoint',{version:5,methods:seed.methods,criteria:lab.checkpoint()});
