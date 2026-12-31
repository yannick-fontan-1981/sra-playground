// Infer the first replaceable part of a route. Multiple places can
// supply the same function and consuming the same stock twice is illegal.
import {landscape} from './supports.mjs';
import {reach} from '../../factors/travel-space.mjs';

// The graph contracts each current bank to one vertex. For each
// component retain the price of reaching the destination, including
// the component itself if it needs material. Incoming links can be
// asymmetric. No assignment is inferred just from a geometric price.
export function periphery(map,target,budget){
  const {links,cells,classes,material}=map;
  if(target<0||!cells[target]?.length||budget.tests<links.length)return;
  budget.tests-=links.length;
  const incoming=cells.map(()=>new Set());
  const toll=cells.map(ids=>Number(material[ids[0]]===2));
  for(const [u,v]of links)incoming[classes[v]].add(classes[u]);
  const prices=cells.map(()=>Infinity),queue=[target];
  prices[target]=toll[target];
  while(queue.length){
    const x=queue.shift();
    for(const k of incoming[x]){
      if(!budget.tests)return;
      budget.tests--;
      const d=prices[x]+toll[k];
      if(d>=prices[k])continue;
      prices[k]=d;
      if(toll[k])queue.push(k);else queue.unshift(k);
    }
  }
  return prices;
}

export function bankNeed(m,q,budget,options={}){
  const {g,state:s}=m;
  if(!s.crates.length||!g.sites.length||!g.water.some(Boolean)||s.agents.length!==g.sites.length)return;
  const map=landscape(m);
  if(!map)return;
  const {classes,cells,material,links}=map;
  const source=classes[s.agents[0]],target=classes[g.sites[0]];
  // The first experiment concerns one shared crossing. Do not conflate
  // separate trips or independent admissions when the banks differ.
  if(source<0||target<0||source===target||material[s.agents[0]]!==1||material[g.sites[0]]!==1||
     s.agents.some(a=>classes[a]!==source)||g.sites.some(x=>classes[x]!==target))return;
  const stock=s.crates.filter(k=>classes[k]===source);
  if(!stock.length)return;
  const response=options.localBank?null:q.ask('walk.batches',{
    'cell.links':links,'cell.bank':classes,'bank.toll':cells.map(row=>Number(material[row[0]]===2)),
    'bank.origin':source,'bank.destination':target,'supply.stock':[s.crates.length]
  },'can-the-remaining-stock-cover-an-axial-route');
  if(response&&(!response.value?.[0]||!Number.isInteger(response.carry)||response.carry<1))return;
  const prices=periphery(map,target,budget);
  if(!prices||prices[source]<1||prices[source]>s.crates.length||
    (response&&prices[source]!==response.carry))return;
  const edge=new Set();
  for(const [p,v]of links)if(classes[p]===source&&material[v]===2&&
    (options.anyBank||prices[classes[v]]===prices[source]))edge.add(v);
  if(!edge.size)return;
  const sites=[...edge];
  const need={stock,available:s.crates.length,required:prices[source],sites,prior:s.bridges.slice(),
    profile:prices[source]===s.crates.length?'saturated':'slack',
    source:cells[source].length,target:cells[target].length};
  const members=new Set(cells[source]),domain=new Set(sites);
  const dist=reach(g),far=g.w+g.h;
  const installed=u=>u.bridges.length>s.bridges.length&&s.bridges.every(t=>u.bridges.includes(t))&&
    u.bridges.some(t=>domain.has(t))&&u.crates.length<s.crates.length;
  function approach(u){
    if(installed(u))return 0;
    if(s.bridges.some(t=>!u.bridges.includes(t)))return 10*far;
    let best=5*far;
    for(const k of u.crates){
      if(!members.has(k))continue;
      let d=far;
      for(const t of sites)d=Math.min(d,dist(t,k));
      if(3*d>=best)continue;
      for(const [j,a]of u.agents.entries())
        best=Math.min(best,3*d+dist(a,k)+Number(j!==u.turn));
    }
    return best;
  }
  return {need,approach,pending:u=>installed(u)?[]:[prices[source]]};
}
