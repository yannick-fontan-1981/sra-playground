// Probability that two live explanations predict different observations.
// The caller supplies the canonical form of each observable outcome.
const identity=t=>t;
// Relate a worst remaining ambiguity, an expected number removed and
// the number of distinguishable unordered pairs. When pruning, do not
// report statistics for a partial partition as though it were complete.
export function partitionBy(values,visible=identity,{ceiling=Infinity,members=false}={}){
  const counts=new Map(),buckets=members?new Map():undefined;
  let worst=0,squares=0,size=0;
  for(const value of values){
    const key=visible(value);
    const n=(counts.get(key)??0)+1;
    if(n>ceiling)return;
    counts.set(key,n);
    if(members){
      if(n===1)buckets.set(key,[]);
      buckets.get(key).push(value);
    }
    size++;squares+=2*n-1;
    if(n>worst)worst=n;
  }
  const pairs=size*(size-1)/2;
  return {size,groups:counts.size,counts,buckets,worst,squares,pairs,
    separated:(size*size-squares)/2,
    gain:size?size-squares/size:0,
    separation:size?1-squares/(size*size):0};
}

// Inputs are disjoint groups after aggregation, in their existing
// numeric order. Prior support may differ across explanations.
export function weightedSeparation(weights,total){
  if(!total)return 0;
  let collision=0;
  for(const n of weights)collision+=(n/total)**2;
  return 1-collision;
}
export function separation(keys){
  const p=partitionBy(keys);
  return weightedSeparation(p.counts.values(),p.size);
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
