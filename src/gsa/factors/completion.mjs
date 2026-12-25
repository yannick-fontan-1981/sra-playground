// A conjunction of observed and hypothetical preconditions. Bit positions
// are scoped to one planning problem. Neither a token nor a destination
// is intrinsically consumable, exclusive, enabled or a goal.
import {alternatives} from './search.mjs';

export function fluents(){
  const names=new Map();
  return {bit(name){
    if(!names.has(name))names.set(name,1n<<BigInt(names.size));
    return names.get(name);
  },list(flags){return [...names].filter(([,bit])=>!!(flags&bit)).map(([k])=>k)}};
}
export function permits(flags,{require=0n,exclude=0n,any=0n,blocked=false}={}){
  return !blocked&&(flags&require)===require&&!(flags&exclude)&&(!any||!!(flags&any));
}
export function apply(flags,{set=0n,clear=0n,flip=0n}={}){
  return ((flags&~clear)^flip)|set;
}
// All effects of one arrival see the same previous flags. Treat a
// redirected endpoint as one transition rather than an automatic loop.
export function transition(state,edge,laws){
  const old=state.flags;
  if(!permits(old,edge))return;
  const trip=laws.get(edge.to);
  if(!permits(old,trip))return;
  let flags=apply(old,edge),at=edge.to;
  for(const event of trip?.effects??[]){
    if(!permits(old,event))continue;
    flags=apply(flags,event);
    if(event.redirect!=null)at=event.redirect;
  }
  return {state:{at,flags},edge,risk:edge.risk??0};
}
export function assemble({start,flags=0n,options,laws,goals,remaining,limit=4500}){
  const operators=options.map(op=>({command:op.command,project:s=>{
    const e=op.edge(s);
    if(e)return transition(s,e,laws);
  }}));
  const objectives=goals.map(g=>({...g,holds:s=>s.at===g.at&&permits(s.flags,g)}));
  return alternatives({at:start,flags,initial:true},operators,objectives,{
    identify:s=>s.at+'@'+s.flags,remaining,limit
  });
}
export function contract(laws,k){
  if(!laws.has(k))laws.set(k,{require:0n,exclude:0n,effects:[]});
  return laws.get(k);
}
export function complete(pool,laws,group,target){
  let require=0n;
  for(const id of group){
    const bit=pool.bit('visited/'+id);
    contract(laws,id).effects.push({set:bit});
    require|=bit;
  }
  contract(laws,target).require|=require;
  return require;
}
export const siteId=x=>x.id??x.t.i;
