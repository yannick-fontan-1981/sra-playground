// A credit allows a narrow, revocable prior for the next observation
// domain of *this* run. No positions, routes, timing phases, targets,
// choices, level numbers, screen, or external persistence.
import {generation} from './generation.mjs';
import {mark,shade} from './temporal-means.mjs';
import {inferOrder} from './symbol-neighbors.mjs';

function scale(t){
  const {width,height,step,empty}=t;
  return {width,height,step,empty};
}
export function summarize(x,g){
  if(!x?.groups?.size||!x.reading||!x.example||!x.motion)return;
  const symbols=new Map();
  for(const [token,group]of x.groups){
    if(!g.spend('links',token.length+group.samples.length+(x.tracks?.length??0)))return;
    const renewal=x.stock.get(token);
    if(renewal?.capacity){
      symbols.set(token,{role:'renewal',capacity:renewal.capacity});continue;
    }
    const t=x.tracks?.find(t=>t.token===token);
    const masks=t?.cases??group.samples.filter(u=>mark(u.prior)!==mark(u.seen)).length;
    const dyes=t?.dyes??group.samples.filter(u=>shade(u.prior)!==shade(u.seen)).length;
    if(!!masks===!!dyes)continue;
    const maps=t?.maps??group.maps;
    if(masks&&maps){
      if(!g.spend('comparisons',masks+maps.length*x.reading.values.length))return;
      symbols.set(token,{role:maps.length?'orientation':'class',maps:maps.map(m=>m.slice()),samples:masks});
    }else if(dyes){
      const order=t?.order??inferOrder(x.sites.get(group.sites[0]).box,token.split(',').map(Number),
        x.background,group.samples.map(u=>[shade(u.prior),shade(u.seen)]),g);
      if(order)symbols.set(token,{role:'ink',order:new Map(order),samples:dyes});
    }
  }
  if(!symbols.size||!g.spend('inspected',x.motion.observations.size+2)||g.stats.cuts.length)return;
  const motion=new Map();
  for(const [tag,m]of x.motion.observations)if(m.count>=2)motion.set(tag,{...m});
  return {actor:x.actor,pitch:x.pitch,background:x.background,
    reading:scale(x.reading),example:scale(x.example),symbols,motion};
}

// A host transition, reset, undo or unexplained discontinuity is
// ineligible. This boundary is the only place a draft can be promoted.
export function intraRun(){
  let draft,prior;
  function settle(x,cost){
    const g=generation(cost,'extract-prior');
    draft=summarize(x,g);
    if(!draft)return {retained:0,work:g.stats};
    const roles=[...draft.symbols.values()].map(t=>t.role);
    return {retained:roles.length,roles,extensions:draft.motion.size,work:g.stats};
  }
  function boundary(revoked){
    prior=revoked?undefined:draft;
    draft=undefined;
  }
  function lookup(h,g){
    if(!prior||!g.spend('comparisons',3))return;
    const a=prior;
    if(h.focus.kind!==a.actor||a.background!==h.floor||a.pitch!==h.pitch)return;
    return a;
  }
  return {settle,boundary,lookup};
}
