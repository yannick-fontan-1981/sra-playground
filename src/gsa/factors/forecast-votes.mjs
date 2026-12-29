// Each independent family has at most one vote. A larger supply of
// synonyms within one family does not increase its total weight.
export function addVote(map,group,value){
  let r=map.get(group);
  if(!r)map.set(group,r={total:0,outcomes:new Map()});
  r.total++;
  r.outcomes.set(value,1+(r.outcomes.get(value)??0));
}
export function updateChoice(priors,sources,exclude){
  const counts=new Map();
  let supporting=0;
  for(const [name,{total,outcomes}]of sources??[]){
    if(name===exclude)continue;
    supporting++;
    for(const [value,count]of outcomes){
      if(!priors.has(value))throw Error('An observed vote is not among the compared forecasts');
      counts.set(value,(counts.get(value)??0)+count/total);
    }
  }
  if(supporting)for(const [value,prior]of priors)
    priors.set(value,(prior+(counts.get(value)??0))/(1+supporting));
  let chosen;
  for(const [value,weight]of priors)if(chosen==null||priors.get(chosen)+1e-12<weight)chosen=value;
  return {chosen,supporting};
}
