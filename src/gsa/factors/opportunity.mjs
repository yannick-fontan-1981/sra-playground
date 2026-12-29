import {firstGoal} from './search.mjs';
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

// Reserve a return to the initial public configuration before the goal is
// known. All live explanations must permit it. Explanations with the same
// observation need one common response. Here 'credit' inside contingentPlan
// denotes local restoration only, never environment credit.
export function returnExperiment(worlds,probe,options,advance,read,{
  remaining,limit=768,reserve=0,maxCost=4,cost=()=>1
}={}){
  if(!Array.isArray(worlds)||!worlds.length||!Number.isSafeInteger(remaining)||!Number.isSafeInteger(reserve)||reserve<0||
    !Number.isSafeInteger(maxCost)||maxCost<1||!Number.isSafeInteger(limit)||limit<1)
    throw Error('Expected alternatives, a positive limit and a finite horizon');
  const initial=read(worlds[0]),key=JSON.stringify(initial);
  if(!observable(initial)||worlds.some(w=>JSON.stringify(read(w))!==key))
    throw Error('Starting observations must agree');
  const budget=Math.min(maxCost,remaining-reserve);
  if(budget<1)return {status:'budget',tested:0,expanded:0};
  const sources=worlds.map(world=>({world,start:true}));
  const choose=states=>states[0].start?[probe]:options;
  function predict({world},action){
    const v=advance(world,action);
    if(v==null)return v;
    const reading=read(v);
    if(!observable(reading))return;
    return {reading,credit:JSON.stringify(reading)===key,next:{world:v,start:false}};
  }
  let tested=0,expanded=0,missing=false;
  // Reuse the same limit across depths. A short plan is preferable even
  // if an earlier direction could return via a longer detour.
  for(let depth=1;depth<=budget;depth++){
    if(Math.max(expanded,tested)>=limit)return {status:'limit',tested,expanded};
    const t=contingentPlan(sources,choose,predict,{remaining:depth,cost,limit:limit-Math.max(expanded,tested)});
    tested+=t.tested;expanded+=t.expanded;
    if(t.plan)return {status:'restorable',tested,expanded,cost:t.plan.worst,plan:t.plan};
    if(t.status==='limit')return {status:'limit',tested,expanded};
    if(t.unknown)missing=true;
  }
  return {status:missing?'unknown':'no-return-within-horizon',tested,expanded};
}

// A pair of deterministic explanations can agree for a long time.
// Search their product up to the first *public* disagreement. A hidden
// distinction remains part of the search state but cannot end the test.
// A missing transition is not a prediction that the observer sees nothing.
// Choices may depend on the two current states, not the path to them.
export function separatingTrial(pair,choices,predict,{identify,remaining,limit=2048}={}){
  if(!Array.isArray(pair)||pair.length!==2||!Number.isSafeInteger(remaining)||remaining<0||
     !Number.isSafeInteger(limit)||limit<0||typeof identify!=='function')throw Error('Invalid experiment');
  let missing=0,unsafe=0,tested=0;
  const trial=firstGoal(t=>t.split);
  const operations=({worlds})=>Array.from(choices(worlds),command=>({command,project:()=>{
    tested++;
    const predictions=worlds.map(w=>predict(w,command));
    if(predictions.some(t=>t===null)){unsafe++;return}
    if(predictions.some(t=>t===undefined)){missing++;return}
    const readings=predictions.map(t=>{
      if(typeof t.credit!=='boolean'||!observable(t.reading)||!t.credit&&t.next===undefined)
        throw Error('Expected a deterministic observation');
      return [t.credit,t.reading];
    });
    const split=partitionBy(readings,t=>JSON.stringify(t)).groups===2;
    if(!split&&predictions[0].credit)return;
    return {state:{worlds:predictions.map(t=>t.next),split},readings};
  }}));
  const result=trial.search({worlds:pair,split:false},operations,{
    identify:t=>{
      if(t.split)return 'separated';
      const keys=t.worlds.map(w=>identify(w));
      if(!keys.every(observable))throw Error('Expected comparable state keys');
      return JSON.stringify(keys);
    },remaining,limit});
  const path=result.paths[0]?.path;
  const status=path?'separated':result.cut?'limit':missing?'unknown':'no-safe-test-within-budget';
  return {status,tested,missing,unsafe,expanded:result.expanded,
    ...path&&{commands:path.map(t=>t.command),expected:path.map(t=>t.edge.readings)}};
}
