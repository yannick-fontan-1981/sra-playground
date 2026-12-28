import {CriterionLab} from '../../src/gsa/criterion-lab.mjs';
import {applies} from '../../src/gsa/criterion-search.mjs';
import {runner,seed} from './criteria.mjs';
import {save} from './principles.mjs';
import M39 from '../../docs/meta/M39.json' with {type:'json'};
import M42 from '../../docs/meta/M42.json' with {type:'json'};
import assert from 'node:assert/strict';

const cases=M39.interventions.map(t=>{
  const {source,facts}=t.initial.steps.find(s=>s.decision).decision;
  return {code:t.code,level:t.level,prefix:t.prefix,first:t.first,source,facts};
});
const publicCases=cases.map(({source,facts})=>({source,facts}));
const lab=new CriterionLab(M42.final);
const study=[];
for(;;){
  const choice=lab.choose(publicCases);
  if(!choice?.disagreement)break;
  const before=lab.survivors();
  const step=await lab.investigate(publicCases,runner(cases));
  const after=lab.survivors();
  const predictions=before.map(when=>({when,activate:applies({when},step.pair.facts)}));
  study.push({predictions,step,after});
  console.log(choice,step.review.change,before.length,after.length);
  assert.deepEqual(after,new CriterionLab(lab.checkpoint()).survivors());
}
save('M46',{study,state:lab.state(),remaining:lab.survivors()});
save('M46-checkpoint',{version:5,methods:seed.methods,criteria:lab.checkpoint()});
