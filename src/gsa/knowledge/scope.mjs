// Local demands concern an existing conditional plan. No prediction after
// its deadline, no assertion that a missing means is actually available.
export function reviewNeeds(binding,demands,tick,limit=32){
  if(!Number.isSafeInteger(tick)||tick<0||!Number.isSafeInteger(limit)||limit<0)
    throw Error('Invalid scope');
  if(binding.tick!==undefined&&binding.tick!==tick)throw Error('Stale binding');
  const items=[];
  let spent=0;
  for(const {goal,from,until} of demands){
    if(!Number.isSafeInteger(from)||!Number.isSafeInteger(until)||from<0||from>until)
      throw Error('Invalid window');
    if(tick>until)continue;
    if(tick<from){items.push({goal,state:'defer',from});continue}
    const answer=binding.ask(goal,limit-spent);
    spent+=answer.branches+answer.checks;
    const state=answer.status==='found'?'maintain':
      answer.status==='incompatible'?'establish':'insufficient';
    items.push({goal,state,until,answer});
  }
  return {items,spent};
}
