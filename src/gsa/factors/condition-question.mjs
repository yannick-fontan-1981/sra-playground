// Choose a way to test an explanation only if its possible answers
// affect which intervention would satisfy an outstanding condition.
import {consequence,decideCondition} from './condition-branches.mjs';

export function activationQuestion(scope,records,prefix,choices,{remaining,reserve=1}={}){
  function recommend(child){
    const plans=new Set();
    let length=Infinity,known=false;
    for(const q of choices){
      if(q.available===false||q.cost+(q.restore??0)+reserve>remaining)continue;
      const answers=consequence(child,scope.k,prefix,q.input);
      const j=answers.indexOf(true);
      // An inconclusive prefix cannot promise a change of polarity.
      if(answers.slice(0,j<0?undefined:j+1).some(x=>x==null))continue;
      known=true;
      if(j<0)continue;
      if(j+1<length){plans.clear();length=j+1}
      if(j+1===length)plans.add(JSON.stringify(q.commands.slice(0,length)));
    }
    if(plans.size)return [...plans].sort();
    if(known)return 'seek another cause';
  }
  return decideCondition(scope,records,{prefix,choices,recommend,remaining,reserve});
}
