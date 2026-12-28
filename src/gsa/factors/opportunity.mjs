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

// A contingent plan is an AND over observable replies and an OR over
// available interventions. Different latent states with the same reply
// must share the next command. Prediction returns null for a ruled-out
// transition and undefined for missing information. Unknown branches
// never prove failure, and a search limit never certifies feasibility.
function observable(t){
  return t===null||['boolean','string'].includes(typeof t)||Number.isFinite(t)||
    (Array.isArray(t)&&Array.from(t).every(observable));
}
export function contingentPlan(worlds,choices,predict,{remaining,cost=()=>1,limit=8192,exhaustive=true}={}){
  if(!Array.isArray(worlds)||!worlds.length||!Number.isSafeInteger(remaining)||remaining<0||
     !Number.isSafeInteger(limit)||limit<0)throw Error('Expected finite alternatives and budgets');
  let expanded=0,tested=0,blocked=0,unknown=0,cut=false;
  function visit(states,left,depth){
    if(cut||left<1)return;
    if(depth>128){cut=true;return}
    for(const action of choices(states,left)){
      if(expanded>=limit){cut=true;return}
      expanded++;
      const price=cost(action);
      if(!Number.isSafeInteger(price)||price<=0)throw Error('A probe must have a positive cost');
      if(price>left)continue;
      const predicted=[];
      let feasible=true;
      // A single hypothesis may itself have several possible responses
      // (opposition, an uncontrolled event, a sensor that occasionally
      // hides a mark). Account for each response before certifying a plan.
      // An empty family does not certify success by vacuity.
      outcomes:for(const world of states){
        if(tested>=limit){cut=true;return}
        const result=predict(world,action);
        const family=Array.isArray(result)?result:[result];
        if(!family.length){tested++;unknown++;feasible=false;break}
        for(const step of family){
          if(tested>=limit){cut=true;return}
          tested++;
          if(step===null){blocked++;feasible=false;break outcomes}
          if(step===undefined){unknown++;feasible=false;break outcomes}
          if(typeof step.credit!=='boolean'||!observable(step.reading)||!step.credit&&step.next===undefined)
            throw Error('Expected a public outcome and a complete successor');
          predicted.push(step);
        }
      }
      if(!feasible)continue;
      const divided=partitionBy(predicted,t=>JSON.stringify([t.credit,t.reading]),{members:true});
      const branches=[];
      let worst=0;
      for(const group of divided.buckets.values()){
        const {credit,reading}=group[0];
        const next=credit?undefined:visit(group.map(t=>t.next),left-price,depth+1);
        if(cut)return;
        if(!credit&&!next)break;
        worst=Math.max(worst,next?.worst??0);
        branches.push({credit,reading,support:group.length,...next&&{next}});
      }
      if(branches.length===divided.groups)
        return {action,price,worst:price+worst,support:states.length,branches};
    }
  }
  const plan=visit(worlds,remaining,0);
  const status=plan?'certified':cut?'limit':unknown||!exhaustive?'unknown':'infeasible';
  return {status,plan,expanded,tested,blocked,unknown};
}
