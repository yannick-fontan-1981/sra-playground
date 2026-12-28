// Infer the minimum visible transport that explains changes at named
// sites. Cancel stationary layers independently at each address. This
// cannot see an exchange of indistinguishable marks or an item which
// leaves and returns. It is never evidence that such a move was refused.
import {multiset,residuals} from './material-flow.mjs';
import {distinct} from './collections.mjs';
import {key} from './scene.mjs';

// For a single label, any unmatched origin can supply any unmatched
// destination. The tight lower and upper bounds below are marginal:
// choosing upper bounds independently does not form a joint assignment.
// A positive lower bound is required to attribute a visible movement.
export function conservation(before,after){
  if(!Array.isArray(before)||!Array.isArray(after)||before.length!==after.length)return;
  const changed=[],notes=new Map();
  for(let i=0;i<before.length;i++){
    if(!Array.isArray(before[i])||!Array.isArray(after[i]))return;
    const {removed,added}=residuals(before[i],after[i]);
    if(!removed.length&&!added.length)continue;
    changed.push(i);
    for(const [field,row]of [['from',removed],['to',added]]){
      for(const [value,n]of multiset(row)){
        if(!notes.has(value))notes.set(value,{from:[],to:[]});
        notes.get(value)[field].push([i,n]);
      }
    }
  }
  const losses=[],gains=[],routes=[];
  const count=a=>a.reduce((n,t)=>n+t[1],0);
  for(const [value,{from,to}]of notes){
    const delta=count(to)-count(from);
    if(delta){
      (delta<0?losses:gains).push({value,units:Math.abs(delta),from,to});
      continue;
    }
    const total=count(from);
    for(const [a,s]of from)for(const [b,d]of to)
      routes.push({value,from:a,to:b,min:Math.max(0,s+d-total),max:Math.min(s,d)});
  }
  const conserved=!losses.length&&!gains.length;
  const determined=conserved&&routes.every(t=>t.min===t.max);
  const edges=new Map();
  for(const r of routes)if(r.min){
    const k=key([r.from,r.to]);
    if(!edges.has(k))edges.set(k,{from:r.from,to:r.to,parts:[]});
    edges.get(k).parts.push({value:r.value,units:r.min});
  }
  return {conserved,determined,changed,losses,gains,routes,legs:[...edges.values()]};
}

// The same direction can carry many nested layers. Distinguish the
// topology of the directed transfers from how many parts travelled.
export function structure(flow){
  if(!flow)return 'unobserved';
  if(!flow.changed.length)return 'silent';
  if(!flow.conserved)return 'unbalanced';
  if(!flow.determined)return 'ambiguous';
  const {legs}=flow;
  if(legs.length===1)return 'move';
  const out=new Map(legs.map(t=>[t.from,t.to]));
  const into=new Set(legs.map(t=>t.to));
  const split=out.size<legs.length,merge=into.size<legs.length;
  if(split||merge)return split&&merge?'network':split?'split':'merge';
  const start=legs.find(t=>!into.has(t.from))?.from??legs[0].from;
  let i=start;
  const seen=new Set();
  while(!seen.has(i)&&out.has(i)){seen.add(i);i=out.get(i)}
  if(seen.size!==legs.length)return 'disconnected';
  return i!==start?'chain':legs.length===2?'exchange':'cycle';
}

// Only a complete census of the declared sites may license a claim.
// A missing detector reading is different from an observed empty site.
export function layers(scene,sites,read=t=>t.kind,accept){
  if(!scene||distinct(sites.map(key)).length!==sites.length)return;
  const bins=new Map(sites.map(p=>[key(p),[]]));
  for(const t of scene.objects){
    const bin=bins.get(key(t.p));
    if(bin&&(!accept||accept(t)))bin.push(read(t));
  }
  const groups=[...bins.values()];
  if(groups.every(v=>v.length&&v.every(k=>k!=null)))return groups;
}
export function observeFlow(before,after,sites,read){
  const flow=conservation(layers(before,sites,read),layers(after,sites,read));
  return {kind:structure(flow),flow};
}
