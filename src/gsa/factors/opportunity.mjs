// Probability that two live explanations predict different observations.
// The caller supplies the canonical form of each observable outcome.
export function separation(keys){
  if(!keys.length)return 0;
  const counts=new Map();
  for(const k of keys)counts.set(k,1+(counts.get(k)??0));
  return 1-[...counts.values()].reduce((s,n)=>s+(n/keys.length)**2,0);
}

// An experiment consumes an option. Price it by the extra commands needed
// to reach the goal in each remaining world, including loss of a solution.
// Never assume that a discriminating gesture can be freely reversed.
export function opportunity(options,worlds,preview){
  let best;
  for(const choice of options){
    const keys=[],answers=[];
    let lost=0,extra=0;
    for(const world of worlds){
      const {key,answer,cost}=preview(world,choice);
      keys.push(key);
      if(!answer){lost++;continue}
      extra+=Math.max(0,cost-world.path.length);
      answers.push({world,answer});
    }
    if(!answers.length)continue;
    const split=separation(keys);
    const value=split-extra/worlds.length;
    if(!best||lost<best.lost||lost===best.lost&&value>best.value){
      best={choice,split,extra,lost,value,answers};
    }
  }
  return best;
}
