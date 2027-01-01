// Extend the observed displacement only over publicly comparable
// support. A local exception gives a contact to try, not a known goal.
import {reopen} from './continuity-window.mjs';
import {move,unit,at,key,midpoint} from '../../factors/scene.mjs';
import {coincide,translate,footprint} from './effect-observation.mjs';

function outline(scene,box,h,g){
  const surface=footprint(scene,box,g);
  if(!surface)return;
  const floor=surface.tones.includes(h.floor);
  // Do not spend a new pursuit on a projected arrival at a demonstrably
  // transient occurrence. Geometric access remains provisional.
  if(h.occupancy){
    if(!g.spend('comparisons'))return;
    const name=key(midpoint(box));
    if(!h.occupancy.accessible.has(name))return;
    if(h.occupancy.transient.has(name))return {ground:true,content:false,sameSurface:true,tones:surface.tones};
  }
  return {ground:floor&&surface.uniform,content:!surface.uniform,
    sameSurface:floor,tones:surface.tones};
}
function permits(h,from,d){
  return !h.blocked.some(t=>coincide(from,t.from)&&d===t.d);
}
function reuse(scene,h,menu,left,g,trace){
  const r=h.route;
  if(!r?.commands.length||r.commands.length>left)return;
  if(!g.spend('comparisons',r.commands.length*(1+menu.length+h.blocked.length)))return;
  let box=h.box,focus=h.focus.at;
  for(const [i,d] of r.commands.entries()){
    if(!menu.includes(d)||!permits(h,focus,d))return;
    box=translate(box,unit[d],h.pitch);
    focus=at(focus,unit[d],h.pitch);
    const t=outline(scene,box,h,g);
    if(!t)return;
    if(i===r.commands.length-1){
      if(!coincide(midpoint(box),r.destination)||!t.content||t.tones.join()!==r.tones.join())return;
    }else if(!t.ground)return;
  }
  trace.resumed=r.commands.length;
  return [r];
}
function paths(n,last){
  const a=[last];
  while(n.parent){a.push(n.d);n=n.parent}
  return a.reverse();
}

export function approach(scene,h,menu,remaining,g,cost,trace,options){
  const retries=options.validity?reopen(h,scene,menu,remaining,g,cost,options,trace):null;
  const carry=!options.withoutResumption&&reuse(scene,h,menu,remaining,g,trace);
  if(carry)return carry;
  const dirs=menu.filter(move).sort((a,b)=>a-b);
  if(!dirs.length||!h.pitch||g.stats.cuts.length)return [];
  if(!cost.budget.walks||cost.available<3||!cost.open()){
    g.cut('walks');return [];
  }
  cost.budget.walks--;
  const queue=[{box:h.box,focus:h.focus.at,depth:0}];
  const keyed=new Set([key(h.focus.at)]),candidates=new Map();
  for(let i=0;i<queue.length;i++){
    const n=queue[i];
    if(n.depth>=remaining)continue;
    if(!cost.budget.search){g.cut('expansions');break}
    cost.budget.search--;trace.expanded++;
    for(const d of dirs){
      if(!g.spend('links',1+h.blocked.length))return [];
      const retry=i===0&&retries?.has(d);
      if(!retry&&!options.insistent&&!permits(h,n.focus,d))continue;
      const pos=at(n.focus,unit[d],h.pitch),k=key(pos);
      if(keyed.has(k))continue;
      const box=translate(n.box,unit[d],h.pitch);
      const t=outline(scene,box,h,g);
      if(!t){if(g.stats.cuts.length)return [];continue}
      keyed.add(k);
      if(t.ground){
        queue.push({parent:n,box,focus:pos,d,depth:n.depth+1});
      }else if(t.content){
        const destination=midpoint(box);
        if(!g.spend('comparisons',h.visits.length+1+n.depth))return [];
        if(h.visits.some(t=>coincide(t,destination)))continue;
        const [a,b]=destination;
        const priority=Number(!t.sameSurface)+Number(options.focus&&scene.rows[b][a]===h.floor)*2;
        candidates.set(k,{destination,commands:paths(n,d),priority,tones:t.tones});
      }
      g.held(queue.length+keyed.size+candidates.size);
    }
  }
  if(g.stats.cuts.length)return [];
  trace.contacts=candidates.size;
  // The comparison favours an anomaly sharing the traversed surface,
  // then its cheapest route. No inference about the actual reward.
  const result=[];
  for(const v of candidates.values()){
    if(!g.spend('comparisons',result.length+1))return [];
    const i=result.findIndex(t=>v.priority<t.priority||
      v.priority===t.priority&&v.commands.length<t.commands.length);
    if(i>=0)result.splice(i,0,v);
    else result.push(v);
    if(result.length>8){trace.overflow=true;result.pop()}
  }
  if(retries?.size)for(const plan of result){
    const d=plan.commands[0];
    if(retries.has(d))plan.renewal={from:h.focus.at,d,expected:'test-again'};
  }
  return result;
}
