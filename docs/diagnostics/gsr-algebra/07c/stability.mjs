import { learnExceptions, selectProcedure } from '../../../../src/sic/algebra/exceptions.ts';

// Post-transfer diagnostic. Only the exception rules are refitted.
// The underlying 07B reader remains identical across all five omissions.
export function stable(lessons,games,limits) {
  const checks=games.map(code=>learnExceptions(
    lessons.filter(c=>!c.source.startsWith(code+'/')),limits));
  return (model,contest)=>{
    const decision=selectProcedure(model,contest);
    if(decision.kind==='primary')return decision;
    for(const check of checks) {
      const other=selectProcedure(check,contest);
      if(other.kind!==decision.kind || other.value!==decision.value)
        return {kind:'primary',value:contest.primary};
    }
    return decision;
  };
}
