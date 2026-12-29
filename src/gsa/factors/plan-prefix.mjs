// The unsimulated suffix of a program need not invalidate its first
// reproducible transition. A shorter forecast earns just one action.
// It must be assessed again after the observation.
import {equal} from './disclosures.mjs';
import {configure,transition,wins} from './processes.mjs';

export const prefixCounts=()=>({studied:0,common:0,agreed:0,earlier:0,other:0,
  missing:0,unsafe:0,different:0,carried:0,steps:0});
export function forecastPrefix(g,next,relation,steps,model){
  const previous=g.relation,states=[];
  try{
    configure(g,next,relation);
    let s=next;
    for(const {command,edge}of steps){
      const watch={};
      s=transition(g,s,command,model,watch);
      if(watch.risk)return {states,reason:'unsafe'};
      if(!s)return {states,reason:'missing'};
      if(!equal(s,edge.state))return {states,reason:'different'};
      states.push(s);
      if(wins(g,s))break;
    }
    return {states};
  }finally{configure(g,next,previous)}
}
export function preservesFirst(g,next,base,proposal,steps,model,stats){
  const a=forecastPrefix(g,next,base,steps,model),b=forecastPrefix(g,next,proposal,steps,model);
  const n=Math.min(a.states.length,b.states.length);
  stats.studied++;stats.common+=n;stats.steps+=a.states.length;
  if(a.reason)stats[a.reason]++;
  if(n)stats.agreed++;
  else if(a.states.length)stats.earlier++;
  else if(b.states.length)stats.other++;
  if(a.states.length){stats.carried++;return true}
  return false;
}
