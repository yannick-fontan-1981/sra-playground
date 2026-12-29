// If the first assignment proves inadequate, ask which reachable
// programme would help choose among the next alternatives. Include
// observations along the reverse path without assuming a free rewind.
import {rehearse} from './condition-rehearsal.mjs';
import {opposite} from './geometry.mjs';
import {visibleCondition} from './processes.mjs';

export function returnPath(choice,state){
  const path=choice.path,values=choice.input;
  const prior=path.map((_,j)=>j?path[j-1].edge.state:state);
  const back=path.map((t,j)=>({command:opposite(t.command),edge:{state:prior[j]}})).reverse();
  return {path:path.concat(back),outward:values.length};
}
export function returningQuestion(scope,records,prefix,choices,state,left,circuits=[]){
  const probes=choices.map(q=>({...q,forward:q,
    input:q.input.concat([prefix.at(-1),...q.input.slice(0,-1)].reverse())}));
  // The return can expose the *next* response of a delayed mechanism.
  // Do not include the return in the set of goal-directed routes.
  const r=rehearse(scope,records,prefix,probes.concat(circuits),[{prefix,choices}],{remaining:left,reserve:1});
  if(!r?.best)return;
  const {probe,cost,gain,lower,outcomes}=r.best;
  const {path,outward}=probe.circuit?probe:returnPath(probe.forward,state);
  return {value:r.best.value/r.classes,path,proof:{cost,gain,lower,outward,outcomes,classes:r.classes,...probe.circuit&&{circuit:true}}};
}
export const returnStats=()=>({considered:0,proposed:0,started:0,reverse:0,interrupted:0,
  opening:0,recovered:0,failed:0});
export function revisionOnReturn(g,reading,order){
  for(const i of order.outputs){
    const t=g.barrier[i];
    if(t&&visibleCondition(g,reading.state,reading.map,t)===true)return true;
  }
  return false;
}
