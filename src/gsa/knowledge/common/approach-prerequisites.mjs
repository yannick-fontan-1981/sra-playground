// Ask what would make an unavailable contact possible. A site which
// does not support an operator now may be the effect of another action.
// The cheapest explanation kept for each predecessor is a conjecture.
// Mobility, collisions and budget are checked again by the forward search.
import {assign} from '../../factors/permutation.mjs';
import {contactPlaces} from '../atlas/backward-supply.mjs';
import {frontier} from './proximity.mjs';
import {range} from './material-roles.mjs';
import {wet} from './surface-facts.mjs';

const moves=[1,2,3,4],back=[0,2,1,4,3];
const key=s=>s.crates.join(',')+'/'+s.bridges.join(',');
const unused=(items,used)=>items.filter(i=>!used.includes(i));

function inverse(g,site,sign,d,direct){
  if(!sign)return {from:g.step[d][site]};
  if(!direct)return contactPlaces(g.step,site,d,sign);
  const from=g.step[back[d]][site];
  if(from<0)return;
  const actor=sign>0?g.step[back[d]][from]:site,next=sign>0?from:g.step[d][site];
  if(actor>=0&&next>=0)return {actor,next,from};
}

// Only one label per site. A longer detour with a better shared
// prerequisite can be missed. Failure here never excludes a transition.
export function prerequisites(g,s,end,denied,sign,settings,ledger){
  const todo=frontier(),seen=new Map();
  const add=(at,side,via,length,reposition=0)=>{
    const cost=via.length*g.count+length;
    if(cost>=(seen.get(at)?.cost??Infinity))return;
    const item={at,side,via,length,cost,reposition};
    seen.set(at,item);
    todo.add(item,cost);
  };
  const blocked=p=>p<0||g.wall[p]||denied.includes(p);
  // Walking requires the destination itself to be supported. A load
  // delivered to that same material can instead create the support.
  add(end,undefined,!sign&&wet(g,s,end)?[end]:[],0);
  for(let row;(row=todo.remove());){
    if(seen.get(row.at)!==row)continue;
    if(!ledger.pay(4))return;
    for(const d of moves){
      const link=inverse(g,row.at,sign,d,settings.direct);
      if(!link||blocked(link.from)||sign&&(blocked(link.actor)||blocked(link.next)))continue;
      const required=sign&&!settings.omitSide?[link.from,link.actor,link.next]:[link.from];
      const via=[...new Set([...required.filter(p=>wet(g,s,p)),...row.via])];
      if(via.length>s.crates.length)continue;
      const move=row.side==null?0:range(g,link.next,row.side);
      add(link.from,link.actor,via,row.length+1,row.reposition+move);
    }
  }
  return seen;
}

export function pair(state,goals,price,settings,ledger){
  const stock=state.crates,n=stock.length;
  if(goals.length>n||!ledger.pay(n*n+n*n*n))return;
  const matrix=stock.map(p=>Array.from({length:n},(_,j)=>j>=goals.length?0:price(p,goals[j])));
  if(settings.independentStores){
    return goals.map((goal,b)=>{
      let k=0;
      for(let i=1;i<n;i++)if(matrix[i][b]<matrix[k][b])k=i;
      return {goal,cargo:stock[k],cost:matrix[k][b]};
    });
  }
  return assign(matrix).flatMap((b,i)=>b>=goals.length?[]:
    [{goal:goals[b],cargo:stock[i],cost:matrix[i][b]}]);
}

export function prerequisitesFor(g,x,required,ends,sign,settings,ledger,proof){
  if(required.length!==1||!sign||ends.length!==1||x.state.agents.length!==1)return;
  const s=x.state,n=s.crates.length;
  const {plates,sites}=required[0];
  if(plates.length>=n||n>12||!plates.length)return;
  const graphs=new Map(),goals=[],never=g.count*(g.count+1);
  const walking=prerequisites(g,s,ends[0],[],0,settings,ledger)?.get(s.agents[0]);
  if(!walking)return;
  const exit=settings.omitArrival?[]:walking.via;
  const add=site=>{
    const map=prerequisites(g,s,site,sites,sign,settings,ledger);
    if(!map)return false;
    graphs.set(site,map);goals.push(site);
    return true;
  };
  proof.steps=[];
  for(const p of plates)if(!add(p))return;
  const link=(p,h)=>graphs.get(h).get(p);
  // One simultaneous placement per load. A new use of the same
  // material is a competing demand and may change the first pairing.
  for(;;){
    const pairs=pair(s,goals,(p,h)=>link(p,h)?.cost??never,settings,ledger);
    if(!pairs||pairs.some(t=>t.cost===never))return;
    const causes=pairs.map(({goal,cargo})=>({goal,cargo,via:link(cargo,goal).via}));
    const deps=settings.omitSupport?[]:causes.flatMap(a=>a.via);
    const extra=unused([...new Set([...deps,...exit])],goals);
    proof.steps.push({causes,exit,extra});
    if(!extra.length)break;
    if(goals.length+extra.length>n){proof.shortfall=goals.length+extra.length-n;return}
    for(const p of extra)if(!add(p))return;
  }
  if(goals.length===plates.length)return;
  return realization(g,goals,exit,graphs,settings,ledger,proof);
}

export function realization(g,goals,exit,graphs,settings,ledger,proof){
  const link=(p,h)=>graphs.get(h).get(p),never=g.count*(g.count+1);
  proof.goals=goals;
  proof.priced=0;
  const memo=new Map();
  function bundle(z){
    const left=unused(goals,z.bridges);
    const price=(p,h)=>{
      const route=link(p,h);
      if(!route)return never;
      const due=unused(route.via,z.bridges);
      if(proof.placementOnly&&!settings.omitTurns)return route.length+route.reposition;
      return route.length+due.length+g.count*unused(due,goals).length;
    };
    const pairs=pair(z,left,price,settings,ledger);
    proof.priced++;
    if(!pairs)return {cost:never,sides:[]};
    const sides=[];
    let cost=0;
    for(const {cargo,goal,cost:distance}of pairs){
      const route=link(cargo,goal);
      if(route?.side!=null)sides.push(route.side);
      cost+=Math.min(g.count,distance);
    }
    // In the absence of irreversible conversions, an early delivery
    // can block another. Value remaining interventions and side changes.
    if(proof.placementOnly)return {cost,sides};
    const unmet=left.filter(p=>!z.crates.includes(p));
    return {cost:cost+Math.sqrt(g.count)*unmet.length,sides};
  }
  return {
    met:z=>exit.every(i=>z.bridges.includes(i)),
    rank(z){
      if(!ledger.pay(1+goals.length))return never;
      const k=key(z);
      if(!memo.has(k))memo.set(k,bundle(z));
      const {cost,sides}=memo.get(k);
      return cost+(sides.length?Math.min(...sides.map(p=>range(g,z.agents[0],p))):0);
    }
  };
}
