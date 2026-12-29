// Invent minimal sufficient conjunctions of events. At most 2^10
// distinct sets are needed, regardless of the order of observations.
// The proposition concerns *this* effect in *this* condition. It does
// not claim that every world is monotone.
import {derive} from './finite-relations.mjs';
import {itinerary} from './obligation-tours.mjs';

const includes=(x,y)=>(x&y)===y;
const size=x=>x?1+size(x&(x-1)):0;
export function hypothesisSets(facts,records=[],hints=[],max=10){
  if(facts.length>Math.min(max,10)||new Set(facts).size!==facts.length)return;
  const bits=new Map(facts.map((k,i)=>[k,1<<i]));
  const encode=(set=[])=>[...set].reduce((m,k)=>m|(bits.get(k)??0),0);
  const full=(1<<facts.length)-1;
  // A negative result with an unmeasured participant cannot exclude
  // a law that requires it. A positive one can exclude absent facts.
  const tests=records.filter(r=>r.effect===true||r.effect===false)
    .map(r=>({yes:encode(r.yes),no:encode(r.no),effect:r.effect})).filter(r=>!(r.yes&r.no));
  const priors=hints.map(t=>({bits:encode(t.needs),weight:t.weight}))
    .filter(t=>Number.isFinite(t.weight)&&t.weight>0);
  const list=[],counts=new Map();
  for(let mask=0;mask<=full;mask++){
    if(tests.some(t=>t.effect?!!(t.no&mask):includes(t.yes,mask)))continue;
    const n=size(mask);
    counts.set(n,(counts.get(n)??0)+1);
    list.push({mask,n});
  }
  let mass=0;
  for(const item of list){
    // Adding new conjuncts should not win by duplicated probability.
    // Split the structural prior evenly across surviving cardinalities.
    item.weight=1/counts.get(item.n);
    for(const t of priors)if(t.bits===item.mask)item.weight+=t.weight;
    mass+=item.weight;
  }
  const memo=new Map();
  function measure(mask){
    if(memo.has(mask))return memo.get(mask);
    if(!mass)return;
    const supported=list.filter(h=>includes(mask,h.mask));
    const likelihood=supported.reduce((s,h)=>s+h.weight,0)/mass;
    const v={likelihood,informative:2*likelihood*(1-likelihood),compatible:supported.length,
      total:list.length,conditions:facts.filter((k,i)=>mask&(1<<i))};
    memo.set(mask,v);return v;
  }
  return {list,full,measure,encode,possible:set=>measure(encode(set)),bits,
    refuted:full+1-list.length,measured:tests.length};
}

// A fact can have several producers. Crossing a site is one candidate
// acquisition, losing its state is another. Idempotence applies only to
// the chosen representation of what counts as retained.
export function acquired(space,initial,steps){
  const labels=[...space.bits.keys()];
  const ids=t=>labels.flatMap((k,i)=>t.includes(k)?[i]:[]);
  const output=derive('retention',ids(initial),{steps:steps.map(t=>({
    keep:t.keep&&ids(t.keep),acquire:ids(t.acquire??[])}))});
  return output.map(i=>labels[i]);
}
export function conditionalVisits(graph,start,goal,space,supplies,held,left,{limit=12000,blocked,immediate=false}={}){
  if(!space?.list.length||left<1)return;
  const give=new Map([...supplies].map(([key,values])=>[key,space.encode(values)]));
  const origin={at:start,depth:0,mask:space.encode(held)};
  const queue=[origin],seen=new Map([[start,new Set([origin.mask])]]);
  const choices=[];
  let expanded=0,cut=false;
  for(const u of queue){
    if(u.depth&&u.at===goal){
      const rating=space.measure(u.mask);
      if(rating.likelihood>0){
        choices.push({u,rating});
        if(immediate)break;
      }
      // The first encounter is itself an experiment. A second one
      // requires re-observing which changes were retained.
      continue;
    }
    if(u.depth>=left)continue;
    if(expanded>=limit){cut=true;break}
    expanded++;
    for(const {action,to}of graph.get(u.at)??[]){
      if(u.depth===0&&blocked?.has(action))continue;
      const mask=u.mask|(give.get(to)??0);
      const visits=seen.get(to)??new Set();
      if(visits.has(mask))continue;
      visits.add(mask);seen.set(to,visits);
      queue.push({at:to,action,parent:u,depth:u.depth+1,mask});
    }
  }
  let best;
  for(const {u,rating}of choices){
    const score=rating.likelihood+.20*rating.informative-.32*u.depth/left;
    if(!best||score>best.score||score===best.score&&u.depth<best.u.depth)
      best={score,u,rating};
  }
  if(!best)return {expanded,cut,paths:0};
  const path=[];
  for(let a=best.u;a.parent;a=a.parent)path.push({action:a.action,to:a.at});
  const minimum=Math.min(...choices.map(t=>t.u.depth));
  return {path:path.reverse(),rating:best.rating,extra:path.length-minimum,
    expanded,cut,paths:choices.length,score:best.score};
}

// To find out whether a change is already sufficient, hold the other
// candidates constant. Price the counterfactual where the approach
// is refused *and consumes an action* at the last reachable position.
export function guardedVisit(graph,start,goal,space,supplies,held,left,limit=12000){
  const known=space.encode(held);
  const pending=[...supplies].filter(([,facts])=>space.encode(facts)&~known).map(([v])=>v);
  const regular=budget=>conditionalVisits(graph,start,goal,space,supplies,held,left,{limit:budget});
  if(!pending.length||!known||!space.measure(known)?.likelihood||limit<3)return regular(limit);
  const frozen=new Set(pending);
  const stable=new Map([...graph].map(([p,edges])=>[p,edges.filter(e=>!frozen.has(e.to))]));
  const test=conditionalVisits(stable,start,goal,space,supplies,held,left,
    {limit:Math.floor(limit/3),immediate:true});
  let expanded=test?.expanded??0;
  if(test?.path){
    const stance=test.path.at(-2)?.to??start;
    const fallback=itinerary(graph,stance,pending,goal,left-test.path.length,
      Math.floor(limit/3),undefined,true);
    expanded+=fallback?.expanded??0;
    if(fallback?.path)return {...test,expanded,immediate:true,reserve:fallback.path.length};
  }
  const direct=regular(limit-expanded);
  if(direct)return {...direct,expanded:direct.expanded+expanded,immediate:false};
}
