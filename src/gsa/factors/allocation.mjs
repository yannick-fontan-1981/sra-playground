// Compile competing visual descriptions into the same finite resource
// problem. Positions are variables. A goal is a relation to satisfy for
// every resource. Search has no access to the screen, layout or gestures.
import {alternatives} from './search.mjs';

export function complete(spec,places){
  return places.every((items,j)=>items.every(i=>spec.items[i].where.includes(j)));
}
export function eligible(spec,places,i,j){
  const a=places[i],b=places[j];
  if(i===j||!a?.length||!b||b.length>=spec.capacity[j])return false;
  const token=spec.items[a.at(-1)];
  if(token.admissible&&!token.admissible.includes(j))return false;
  if(b.length&&spec.precedence?.[b.at(-1)]?.includes(a.at(-1)))return false;
  return true;
}
export function transfer(spec,places,i,j){
  if(!eligible(spec,places,i,j))return;
  const next=places.slice();
  next[i]=places[i].slice(0,-1);
  next[j]=places[j].concat(places[i].at(-1));
  return next;
}
export const identity=p=>p.map(a=>a.join(',')).join('/');
export function compose(spec,places,remaining,focus,blocked=new Set(),limit=2200){
  if(complete(spec,places))return {moves:[],cost:0,expanded:0,cut:false};
  const budget=Math.floor((remaining+Number(focus!=null))/2);
  const unsettled=places.reduce((n,x,k)=>n+x.filter(i=>!spec.items[i].where.includes(k)).length,0);
  if(unsettled>budget)return;
  const operations=[];
  for(let i=0;i<places.length;i++)for(let j=0;j<places.length;j++){
    if(i===j||!spec.capacity[j]||!places[i].length&&!spec.capacity[i])continue;
    if(!spec.items.some(t=>!t.admissible||t.admissible.includes(j)))continue;
    operations.push({command:[i,j],project:p=>{
      const state=transfer(spec,p,i,j);
      if(state)return {state,cost:1};
    }});
  }
  const goal={holds:p=>complete(spec,p),worth:()=>1,charge:n=>n};
  const trial=alternatives(places,operations,[goal],{
    identify:identity,remaining:budget,limit,
    avoid:op=>focus!=null&&op.command[0]!==focus||blocked.has(op.command.join('/'))
  });
  const first=trial.paths[0];
  if(!first)return;
  const moves=first.path.map(t=>t.command);
  return {moves,cost:2*moves.length-Number(focus!=null),expanded:trial.expanded,cut:trial.cut};
}
