// Methods act on predicted observations, not on a title, latent engine
// state or an action script. Null is unknown. A missing observation
// never disproves a hypothesis or establishes a guaranteed result.
import {encoded,sameEncoding,total} from './collections.mjs';
import {partitionBy} from './opportunity.mjs';
import {backwardCosts} from './inverse-images.mjs';
import {injections} from './permutation.mjs';
import {recover} from './inquiry.mjs';

const readable=v=>v!=null&&(typeof v!=='number'||Number.isFinite(v))&&
  (Array.isArray(v)?v.every(readable):typeof v!=='object'||Object.values(v).every(readable));
export function verify({predicted,observed}){
  return readable(predicted)&&readable(observed)?sameEncoding(predicted,observed):null;
}
export function revise({hypotheses,record,project}){
  const retained=[],refuted=[],unresolved=[];
  for(const hypothesis of hypotheses){
    let known=false,contradiction;
    for(const t of record){
      const result=verify({predicted:project(hypothesis,t.input),observed:t.observed});
      if(result===false){contradiction=t;break}
      if(result===true)known=true;
    }
    if(contradiction)refuted.push({hypothesis,contradiction});
    else (known?retained:unresolved).push(hypothesis);
  }
  return {retained,refuted,unresolved};
}
export function separate({hypotheses,project}){
  const groups=new Map(),unresolved=[];
  for(const h of hypotheses){
    const signature=project(h);
    if(!readable(signature)){unresolved.push(h);continue}
    const key=encoded(signature);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(h);
  }
  return {groups:[...groups.values()],unresolved};
}
// Do not select a probe which would consume the last guaranteed
// continuation. Selection can be recomputed after recovery.
export function probe({choices,hypotheses,project,remaining=Infinity}){
  if(hypotheses.length<2)return;
  let best;
  for(const choice of choices){
    const cost=choice.cost??1;
    if(cost<1||cost+(choice.reserve??0)>remaining)continue;
    const outcomes=hypotheses.map(h=>project(h,choice));
    if(!outcomes.every(readable))continue;
    const split=partitionBy(outcomes,encoded);
    if(split.groups<2)continue;
    const value=split.gain/cost;
    if(!best||value>best.value||value===best.value&&split.worst<best.worst)
      best={choice,value,cost,worst:split.worst,groups:split.groups};
  }
  return best;
}
export function calibrate(problem){
  const {retained,unresolved,refuted}=revise(problem);
  const candidates=retained.concat(unresolved);
  const next=probe({...problem,hypotheses:candidates,project:(h,t)=>problem.project(h,t.input)});
  return {retained,unresolved,refuted,next,identified:retained.length===1&&!unresolved.length};
}
export function contrast({left,right}){
  const changes=[],open=[];
  for(let i=0;i<Math.max(left.length,right.length);i++){
    if(i>=left.length||i>=right.length){
      changes.push(i);
      continue;
    }
    const result=verify({predicted:left[i],observed:right[i]});
    if(result===false)changes.push(i);
    if(result===null)open.push(i);
  }
  return {changes,open};
}
export function isolate({cases}){
  const effects=[];
  for(let j=1;j<cases.length;j++)for(let i=0;i<j;i++){
    const a=cases[i],b=cases[j];
    if(a.factors.length!==b.factors.length)continue;
    const {changes,open}=contrast({left:a.factors,right:b.factors});
    if(changes.length!==1||open.length)continue;
    const same=verify({predicted:a.observed,observed:b.observed});
    if(same!==null)effects.push({i,j,factor:changes[0],changed:!same});
  }
  return effects;
}
export function decompose({predicted,observed,groups}){
  const {changes,open}=contrast({left:predicted,right:observed});
  return groups.map(positions=>{
    const distinct=positions.filter(k=>changes.includes(k));
    const missing=positions.filter(k=>!Number.isInteger(k)||k<0||open.includes(k)||k>=Math.max(predicted.length,observed.length));
    return {positions,distinct,missing,
      match:distinct.length?false:missing.length||!positions.length?null:true};
  });
}
export function reserve({resources,uses,cost}){
  if(uses.length>resources.length)return;
  const prices=uses.map(t=>resources.map(r=>cost(t,r)??Infinity));
  const result=injections(prices);
  if(!result)return;
  return {assignment:result.best.map(i=>resources[i]),price:result.cost,
    alternatives:result.options.map(ids=>ids.map(i=>resources[i]))};
}
export function rebind({roles,occurrences,eligible,price=()=>0}){
  const result=reserve({resources:occurrences,uses:roles,cost:(r,o)=>eligible(r,o)?price(r,o):Infinity});
  if(!result)return;
  return {...result,ambiguous:result.alternatives.some(g=>g.length>1)};
}
export function regress({goals,edges,limit=Infinity}){
  const incoming=new Map();
  for(const {start,end} of edges){
    if(!incoming.has(end))incoming.set(end,[]);
    incoming.get(end).push(start);
  }
  const {costs,complete}=backwardCosts(goals,q=>incoming.get(q)??[],limit);
  return {costs,complete,admissible:(x,budget)=>costs.has(x)?costs.get(x)<=budget:complete?false:null};
}
export function simulate({state,steps,transition,terminal=()=>false,remaining=Infinity}){
  const trace=[state];
  for(const [j,act] of steps.entries()){
    if(terminal(state))break;
    if(j>=remaining)return {trace,status:'budget'};
    const next=transition(state,act);
    if(next==null)return {trace,status:'unknown'};
    state=next;trace.push(next);
  }
  return {trace,state,status:terminal(state)?'terminal':'observed'};
}
// Compose from actual exit conditions. A common port alone does not
// validate a handoff. The next operation must bind the *current* value.
export function compose({initial,plans,goal,remaining,limit=600,identify=encoded}){
  const queue=[{state:initial,path:[]}],known=new Set([identify(initial)]);
  let expanded=0,unknown=0,cut=false;
  for(const node of queue){
    if(goal(node.state))return {...node,expanded,unknown,cut};
    if(node.path.length>=remaining)continue;
    if(expanded++>=limit){cut=true;break}
    for(const action of plans){
      if(!action.applies(node.state))continue;
      const state=action.predict(node.state);
      if(state==null){unknown++;continue}
      const key=identify(state);
      if(known.has(key))continue;
      known.add(key);queue.push({state,path:node.path.concat([action])});
    }
  }
  return {expanded,unknown,cut};
}
export function robust({worlds,decide}){
  if(!worlds.length)return null;
  let unknown=false;
  for(const w of worlds){
    const result=decide(w);
    if(result===false)return false;
    if(result!==true)unknown=true;
  }
  return unknown?null:true;
}
export function minimize({choices,worlds,cost,remaining=Infinity}){
  const tied=[];
  if(!worlds.length)return;
  let best;
  for(const choice of choices){
    const prices=worlds.map(w=>cost(choice,w));
    if(prices.some(v=>!Number.isFinite(v)||v<0||v>remaining))continue;
    const worst=Math.max(...prices),mean=total(prices)/prices.length;
    if(!best||worst<best.worst||worst===best.worst&&mean<best.mean){
      best={choice,worst,mean};tied.length=0;
    }
    if(worst===best.worst&&mean===best.mean)tied.push(choice);
  }
  if(best)return {...best,tied};
}
export const restore=({entries,...settings})=>recover(entries,settings);
export const methods=Object.freeze({verify,revise,separate,probe,calibrate,contrast,isolate,decompose,
  reserve,rebind,regress,simulate,compose,restore,robust,minimize});
