// Rehearse how the preferred experiment would change possible
// continuations. The target contexts are conjectures made before the
// test. No observation from those contexts may enter the proposals.
import {assess,consequence} from './condition-branches.mjs';
import {valueOfTests} from './decision-value.mjs';

export function rehearse(scope,rows,prefix,probes,goals,{remaining,reserve=0}={}){
  if(scope.truncated)return;
  const {accepted}=assess(scope,rows);
  return valueOfTests({hypotheses:accepted.map(x=>x.child),
    targets:goals.map(x=>x.choices),probes,remaining,reserve,
    observe:(child,probe)=>consequence(child,scope.k,prefix,probe.input),
    achieves(child,option,i){
      const goal=goals[i],answers=consequence(child,scope.k,goal.prefix,option.input);
      for(const response of answers){
        if(response==null)return;
        if(response)return true;
      }
      return false;
    }});
}
