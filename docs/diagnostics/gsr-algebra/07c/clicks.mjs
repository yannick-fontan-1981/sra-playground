import { applyApplicability } from '../../../../src/sic/algebra/applicability.ts';
import { selectProcedure } from '../../../../src/sic/algebra/exceptions.ts';
import { train, scores } from './score.mjs';

export function competition(){
  const offered=new Map(),test=scores('PRSM');
  let learned;
  function contest(source,primary){
    return {source,...offered.get(source),...(primary===undefined?{}:{primary})};
  }
  return {
    prepare(source,facts,views,predictions){
      const values={...views};
      for(const [name,p] of Object.entries(predictions))
        if(p.direct!==undefined)values[name+'Direct']=p.direct;
      offered.set(source,{facts,values});
    },
    select(lessons,model,source,primary){
      learned??=train(lessons.map(l=>({
        ...contest(l.source,applyApplicability(model,l.options)?.value),outcome:l.outcome,
      })));
      const c=contest(source,primary);
      const decision=selectProcedure(learned.model,c);
      return outcome=>test.review(c,decision,outcome);
    },
    report(local){console.log(JSON.stringify({...learned,local,...test.stats}));},
  };
}
