// A past explanation ranks hypotheses. Only observations in the new
// setting may remove candidates there. This distinction also holds
// when a useful experiment is physically reversed.
import {only} from './collections.mjs';

export function analogy(local,earlier){
  const common=local.filter(v=>earlier?.includes(v));
  return {local,earlier,common,refuted:!!earlier?.length&&!common.length,
    suggested:local.length>1?only(common):undefined,confirmed:only(local)};
}

// Save the actual local constraints. A refuted conjunction starts a new
// history, never a claim that the new observation was physically wrong.
export function accumulate(earlier,observed){
  if(!observed.length)return;
  const {common}=analogy(observed,earlier);
  return common.length?common.slice():observed.slice();
}

// Test the next transaction, including any preparatory input, up to
// the first observable effect. An option that destroys a still-open
// solution requires a reason to reject all safer options.
export function exposure(alternatives,propose,judge,remaining=Infinity,worth=()=>true){
  const tried=[];
  let urgent,protectedRoute;
  for(const hypothesis of alternatives){
    const plan=propose(hypothesis);
    if(!plan){tried.push({hypothesis,absent:true});continue}
    const risk=judge(plan);
    tried.push({hypothesis,length:plan.path.length,risk});
    if(!risk&&plan.path.length<=remaining){
      if(urgent&&plan.path.length>urgent.path.length&&!worth(urgent,plan))
        return {plan:urgent,tried,declined:plan.path.length-urgent.path.length};
      return {plan,tried};
    }
    if(risk&&plan.path.length<=remaining)urgent??=plan;
    if(!risk)protectedRoute??=plan;
  }
  // Prefer a safe timely route. When delay itself can lose the goal
  // and every known safe route exceeds the budget, report the gamble.
  if(urgent&&protectedRoute)return {plan:urgent,tried,urgent:true};
  return {plan:protectedRoute,tried};
}
