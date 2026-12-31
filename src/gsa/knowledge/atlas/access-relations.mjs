// Build a directed account of access from the current inferred board.
// Regions are axial. An exchange or a new bridge can refute their relevance.
import {closed} from '../../factors/processes.mjs';
import {form} from './pledges.mjs';

const adjacent=(g,i)=>g.step.slice(1).map(row=>row[i]).filter(i=>i>=0);
const places=(g,set)=>[...set].flatMap(i=>adjacent(g,i));
const direction=(g,a)=>a.dir?g.step[a.dir]?.[a.i]:undefined;
export const distance=(g,x,y)=>Math.abs(x%g.w-y%g.w)+Math.abs(Math.floor(x/g.w)-Math.floor(y/g.w));

// Neighbouring exits with opposed states cannot both be available in
// the same configuration. A projected displacement may bridge the change.
export function opposing(g){
  const channels=[];
  for(const [link,c]of g.conditions.entries()){
    if(!c.plates.length)continue;
    for(const near of c.linked){
      const second=direction(g,near);
      const far=second>=0?(g.barrier?g.barrier[second]:c.linked.find(t=>t.i===second)):null;
      if(!far||g.barrier&&far.condition!==c||near.reversed===far.reversed)continue;
      channels.push({link,first:near.i,second,dir:near.dir});
    }
  }
  return channels;
}

export function regions(m,targets,q,limit=8){
  const {g,state:s}=m;
  if(g.w*g.h!==g.cells.length||g.w>128||g.h>128||g.cells.length>4096)return;
  const free=i=>!g.wall[i]&&!g.barrier[i]&&(!g.water[i]||s.bridges.includes(i));
  const surface=Array.from({length:g.h},(_,y)=>
    Array.from({length:g.w},(_,x)=>Number(free(y*g.w+x))));
  const zones=[],bySite=new Map();
  // Discover only components with an actual participant or objective.
  for(const i of new Set(s.agents.concat(targets))){
    if(bySite.has(i)||!free(i))continue;
    if(zones.length>=limit)return;
    const cells=form(q,'world.terrain.flood',{surface,source:g.cells[i].p},'axis-without-conditional-access');
    if(!cells?.length)return;
    const interior=new Set(cells.map(([x,y])=>y*g.w+x));
    if(!interior.has(i))return;
    const gates=[...new Set(places(g,interior).filter(x=>g.barrier[x]))].sort((a,b)=>a-b);
    const region={size:interior.size,gates,actors:s.agents.flatMap((v,k)=>interior.has(v)?[k]:[]),
      goals:targets.filter(v=>interior.has(v)),interior};
    zones.push(region);
    for(const k of interior)bySite.set(k,region);
  }
  return {zones,bySite};
}

// Contact polarity is inferred by varying just the putative payload.
// The subsequent search must still move a real object to/from that site.
function pivots(g,s,channel){
  const near=g.barrier[channel.first],far=g.barrier[channel.second];
  const c=g.conditions[channel.link];
  const choices=[];
  for(const site of c.plates){
    if(s.agents.includes(site)||s.mirrors.includes(site)||s.threats.includes(site)||s.covered?.includes(site))continue;
    const without={...s,crates:s.crates.filter(x=>x!==site)};
    const withLoad={...without,crates:[...without.crates,site]};
    if(closed(without,near)===closed(withLoad,near)||closed(without,far)===closed(withLoad,far))continue;
    const enterLoaded=!closed(withLoad,near);
    if(closed(withLoad,far)!==enterLoaded)continue;
    choices.push({...channel,site,enterLoaded,withLoad,without});
  }
  return choices;
}

function onlyExit(g,s,region,link){
  if(region.goals.length||region.gates.length!==1)return [];
  const through=region.gates[0],gate=g.barrier[through],beyond=direction(g,gate);
  if(!gate.condition?.plates?.length||beyond==null||beyond<0||g.wall[beyond]||
    region.interior.has(beyond)||gate.condition===g.conditions[link])return [];
  return region.actors.map(role=>({role,condition:g.conditions.indexOf(gate.condition),through,beyond,
    access:!closed(s,gate),size:region.size,sites:gate.condition.plates.slice()}));
}

export function requirements(m,targets,q){
  const {g,state:s}=m;
  if(g.conditions.length>64||g.gates.length>128||s.agents.length>8||targets.length>8||
    g.conditions.some(t=>t.plates.length>32))return;
  const pairs=opposing(g);
  if(!pairs.length||pairs.length>16)return;
  const graph=regions(m,targets,q);
  if(!graph)return;
  const {zones}=graph;
  const alternatives=[];
  for(const pair of pairs){
    const downstream=zones.filter(r=>r.gates.includes(pair.second)&&!r.gates.includes(pair.first)&&
      !r.actors.length&&r.goals.length);
    const exits=zones.flatMap(r=>onlyExit(g,s,r,pair.link));
    for(const to of downstream)for(const target of to.goals){
      for(const {withLoad,without,...gate}of pivots(g,s,pair)){
        // If a goal region can be entered without the load, it cannot
        // by itself justify restoring that load. Other links stay free.
        const needs=zones.filter(r=>r!==to&&!r.actors.length&&r.goals.length&&r.gates.length&&
          r.gates.every(i=>g.barrier[i].condition===g.conditions[gate.link]&&
            closed(without,g.barrier[i])&&!closed(withLoad,g.barrier[i])));
        const portals=needs.flatMap(r=>r.gates);
        if(alternatives.length>=32)return;
        alternatives.push({gate:{...gate,target},traps:exits,restoreFor:portals,
          isolated:to.gates.length===1,extent:to.size});
      }
    }
  }
  // Prioritise a genuine bottleneck. An equally placed competitor
  // remains a rival, not a reason to pick the first parsed object.
  const score=v=>Number(!v.isolated)*(g.cells.length+1)+distance(g,v.gate.second,v.gate.target);
  alternatives.sort((a,b)=>score(a)-score(b));
  if(!alternatives.length||alternatives.length>1&&score(alternatives[0])===score(alternatives[1]))return;
  return {...alternatives[0],alternatives:alternatives.length};
}
