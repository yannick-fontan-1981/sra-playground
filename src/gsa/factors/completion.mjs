// A conjunction of observed and hypothetical preconditions. Bit positions
// are scoped to one planning problem. Neither a token nor a destination
// is intrinsically consumable, exclusive, enabled or a goal.
import {alternatives} from './search.mjs';
import {applies} from './cohorts.mjs';

export function fluents(){
  const names=new Map();
  return {bit(name){
    if(!names.has(name))names.set(name,1n<<BigInt(names.size));
    return names.get(name);
  },list(flags){return [...names].filter(([,bit])=>!!(flags&bit)).map(([k])=>k)}};
}
export function permits(flags,{require=0n,exclude=0n,any=0n,blocked=false,thresholds}={}){
  if(blocked||(flags&require)!==require||flags&exclude||any&&!(flags&any))return false;
  return !thresholds||thresholds.every(({bits,op,expected=true})=>{
    const count=bits.filter(bit=>!!(flags&bit)).length;
    return applies(op,count,bits.length)===expected;
  });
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
  if(!permits(edge.checkAfter?apply(old,edge):old,trip))return;
  let flags=apply(old,edge),at=edge.to;
  const run=events=>{
    for(const event of events??[]){
      if(event.origins&&!event.origins.includes(state.at))continue;
      if(event.enter&&edge.to===state.at)continue;
      if(event.stay&&state.at!==at||event.targets&&!event.targets.includes(at))continue;
      if(!permits(event.after?flags:old,event))continue;
      flags=apply(flags,event);
      if(event.redirect!=null)at=event.redirect;
    }
  };
  if(edge.to!==state.at)run(laws.get(state.at)?.leaving);
  for(const source of edge.release??[])if(source!==state.at)run(laws.get(source)?.leaving);
  for(const source of edge.take??[])if(source!==edge.to)run(laws.get(source)?.effects);
  run(trip?.effects);
  if(at!==edge.to){
    if(!permits(flags,laws.get(at)?.acceptance))return;
    run(laws.get(at)?.landing);
  }
  if(laws.clock)run(laws.clock);
  return {state:{at,flags},edge,risk:edge.risk??0,...edge.cost!=null&&{cost:edge.cost}};
}
export function assemble({start,flags=0n,options,laws,goals,remaining,limit=4500,estimate,complete}){
  const operators=options.map(op=>({command:op.command,project:s=>{
    const e=op.edge(s);
    if(e)return transition(s,e,laws);
  }}));
  const objectives=goals.map(g=>({...g,holds:s=>s.at===g.at&&permits(s.flags,g)}));
  return alternatives({at:start,flags,initial:true},operators,objectives,{
    identify:s=>s.at+'@'+s.flags+(laws.distinguishStart&&s.initial?'#':''),remaining,limit,estimate,complete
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
    const entry=contract(laws,id);
    (entry.directVisits??=new Set()).add(bit);
    entry.effects.push({set:bit});
    require|=bit;
  }
  contract(laws,target).require|=require;
  return require;
}
export const siteId=x=>x.id??x.t.i;
// A remote contact and a physical arrival may designate the same
// member. Relay its visit operator exactly once. A general switch,
// unrelated target or resource modifier is never part of that operator.
export function projectedVisit(laws,recipient,landing,bit){
  if(!bit)return {};
  const rule=laws.get(recipient);
  if(!rule)return;
  const grants=rule.grants?.has(bit);
  if(!grants&&!rule.directVisits?.has(bit))return;
  const effects=grants?rule.landing??[]:rule.effects;
  const active=effects.filter(t=>((t.set??0n)|(t.flip??0n))&bit);
  if(active.length!==1)return;
  const [effect]=active;
  if(Object.keys(effect).length!==1)return;
  if(recipient===landing&&rule.landing?.includes(effect))return {};
  if(effect.set===bit)return {set:bit};
  if(grants&&effect.flip===bit)return {flip:bit};
}


// A counted condition can outlive an event, require a continuous
// occupation, or be undone by the next operation on the same member.
export function quota(pool,laws,sources,target,{name='visited',op='all',mode='event',reset=[]}={}){
  if(!['event','present','toggle'].includes(mode))throw Error('Invalid quota mode');
  const place=contract(laws,target);
  const bits=[];
  for(const id of new Set(sources)){
    const bit=pool.bit(name+'/'+id);bits.push(bit);
    const c=contract(laws,id);
    if((c.grants??=new Set()).has(bit))continue;
    c.grants.add(bit);
    const effects=mode==='toggle'?{flip:bit}:{set:bit};
    c.effects.push(effects);
    (c.landing??=[]).push(effects);
    if(mode==='present')(c.leaving??=[]).push({clear:bit});
  }
  if(!bits.length)throw Error('No quota members');
  (place.thresholds??=[]).push({bits,op});
  const mask=bits.reduce((n,t)=>n|t,0n);
  for(const id of reset)contract(laws,id).effects.push({clear:mask});
  return {mask,bits};
}
// The clock ticks during unrelated actions too. A timer is armed by
// arrival and counts only subsequent ticks. Saturate at expiration.
export function useLimit(pool,laws,id,{when='enter',uses=1,name='right',restore=[]}={}){
  if(!Number.isSafeInteger(uses)||uses<1||uses>64||
     !['enter','leave','elapsed','hold'].includes(when))throw Error('Invalid availability');
  const c=contract(laws,id),steps=[];
  const tokens=Array.from({length:uses},(_,i)=>pool.bit(name+'/'+id+'/'+i));
  const exhausted=tokens.at(-1);
  c.exclude|=exhausted;
  const armed=when==='elapsed'?pool.bit(name+'/'+id+'/armed'):0n;
  if(armed)c.effects.push({set:armed});
  for(const [i,bit] of tokens.entries())
    steps.push({require:armed|(tokens[i-1]??0n),exclude:bit,set:bit,
      ...when==='hold'&&{origins:[id],stay:true},...when==='enter'&&{enter:true}});
  if(when==='enter')c.effects.push(...steps);
  else if(when==='leave')(c.leaving??=[]).push(...steps);
  else (laws.clock??=[]).push(...steps);
  const mask=tokens.reduce((n,b)=>n|b,armed);
  if(restore.length)(laws.clock??=[]).push({targets:restore,clear:mask});
  return {exhausted,mask,tokens};
}
export function rights(laws,a,b){
  const changed={gained:[],lost:[],kept:[],closed:[]};
  for(const [site,c] of laws){
    const old=permits(a,c),now=permits(b,c);
    changed[old?now?'kept':'lost':now?'gained':'closed'].push(site);
  }
  return changed;
}
