// A destination and an apparent transfer law suggest intermediate
// effects, never their order. The physical search sees the full public
// model at every node. All suggestions can fail.
import {firstGoal} from '../../factors/search.mjs';
import {crossing} from '../../factors/obligations.mjs';
import {topology,reflected,reach} from '../../factors/travel-space.mjs';
import {wins,identify} from '../../factors/processes.mjs';
import {projection} from '../../factors/role-dynamics.mjs';
import {composeObligations,remainingEffects} from './causal-order.mjs';

const count=(places,sites)=>places.reduce((n,p)=>n+Number(sites.includes(p)),0);

// Return the dry components already accessible to at least one subject.
// Optimistically ignoring gates prevents a closed door from being
// interpreted as proof that a transfer is indispensable.
export function accessible(g,s) {
  const water=g.water.slice();
  for(const i of s.bridges)water[i]=0;
  const regions=topology({...g,water},true);
  const origins=new Set(s.agents.map(i=>regions[i]).filter(r=>r>0));
  const home=regions.map(v=>Number(origins.has(v)));
  return {water,home,regions};
}

// Backward images are hypotheses. A source can be accessible now, or
// require a scarce service. The shortfall is relative to direct travel,
// not a proof about other possible transport laws.
export function locate(m,goal,menu,budget) {
  const {g,state:s}=m;
  if(!s.mirrors.length||!menu.includes(5)||goal?.role!=='agents'||!goal.missing?.length||
      g.count>1024||g.sites.length>8||s.agents.length>8||s.mirrors.length>8)return;
  const {water,home,regions}=accessible(g,s);
  const inaccessible=goal.missing.filter(target=>!home[target]&&regions[target]>0);
  if(!inaccessible.length)return;
  const routes=[];
  const sites=new Set();
  targets: for(const target of inaccessible){
    if(!budget.tests)break;
    budget.tests--;
    if(crossing(g,s,target,home))continue;
    for(const [j,at] of s.mirrors.entries()){
      const rays=g.reflectors[j]?.directions;
      if(!home[at]||rays?.length!==2)continue;
      for(const [k,ray]of rays.entries()){
        for(const {pivot,other:source} of reflected(g,target,ray,rays[1-k])){
          if(!budget.tests)break targets;
          budget.tests--;
          const mark=[j,target,pivot,source].join('/');
          if(sites.has(mark)||!home[pivot]||water[source]||regions[source]===regions[target])continue;
          sites.add(mark);
          const need=crossing(g,s,source,home);
          if(!need||need.length>s.crates.length)continue;
          routes.push({j,target,pivot,source,need,stock:s.crates.length});
          if(routes.length>=16)break targets;
        }
      }
    }
  }
  routes.sort((a,b)=>a.need.length-b.need.length||
    Number(s.mirrors[b.j]===b.pivot)-Number(s.mirrors[a.j]===a.pivot));
  return routes;
}

// Effects belong to the current projection. A position, a usable route
// and a transfer direction are separate claims. The arrival of a subject
// consumes its presence at the source. Another subject may use it again.
export function requirements(g,s,key) {
  const {j,pivot,source,need}=key;
  const ready=s.agents.includes(source);
  const satisfied=count(s.agents,g.sites);
  const initial=['covered/'+satisfied];
  if(need.every(v=>s.bridges.includes(v)))initial.push('connected');
  if(s.mirrors[j]===pivot)initial.push('directed');
  if(ready)initial.push('present');
  const goal=['covered/'+g.sites.length];
  const operators=[
    {name:'connect',needs:[],gives:['connected'],takes:[]},
    {name:'direct',needs:[],gives:['directed'],takes:[]},
    {name:'arrive',needs:['connected'],gives:['present'],takes:[]}
  ];
  for(let n=satisfied;n<g.sites.length;n++)
    operators.push({name:'cover',threshold:n+1,needs:['directed','present','covered/'+n],
      gives:['covered/'+(n+1)],takes:['present']});
  return {initial,goal,operators};
}

// Re-evaluate which facts have suppliers at every hypothetical position.
// A supplied effect skips its producer even if a different move achieved
// it. Revoking it reopens the need unless the dependent effect is present.
export function frontierFor(g,s,key,spec,outline) {
  const fulfilled=count(s.agents,g.sites);
  const facts=new Set(['covered/'+fulfilled]);
  if(s.agents.includes(key.source))facts.add('present');
  if(s.mirrors[key.j]===key.pivot)facts.add('directed');
  if(key.need.every(x=>s.bridges.includes(x)))facts.add('connected');
  return {fulfilled,...remainingEffects(facts,spec,outline)};
}

function estimator(g,moves,key,spec,outline,left,approach) {
  const {source,pivot,j,need}=key;
  const distance=reach(g);
  const drivers=moves.flatMap((t,i)=>t?.translation&&!t.area&&t.from?.[0]>0?[i]:[]);
  const nearest=(members,p)=>Math.min(g.count,...members.map(site=>distance(p,site)));
  function price(t,op){
    switch(op.name){
      case 'connect':{
        const vacant=need.filter(x=>!t.bridges.includes(x));
        if(t.crates.length<vacant.length)return g.count;
        return vacant.reduce((n,p)=>n+2*nearest(t.crates,p)+12,nearest(t.crates,t.agents[t.turn]));
      }
      case 'direct':
        return 4*distance(t.mirrors[j],pivot)+
          2*nearest(drivers.map(i=>t.agents[i]),t.mirrors[j]);
      case 'arrive':
        return 2*nearest(t.agents.filter(p=>!g.sites.includes(p)),source);
      case 'cover':
        return g.sites.reduce((v,p)=>v+nearest(t.agents,p),0);
    }
  }
  return t=>{
    const {fulfilled,pending,ready}=frontierFor(g,t,key,spec,outline);
    if(!ready.length)return wins(g,t)?0:g.count*(g.sites.length+4);
    const available=approach?ready.slice(0,1):ready;
    const effort=Math.min(...available.map(op=>price(t,op)));
    return (g.sites.length-fulfilled+pending.length)*(g.count+left)+effort;
  };
}

// A control with the same dynamics, physical goal and candidate actions.
function directCost(g) {
  const distance=reach(g);
  return t=>g.sites.reduce((n,p)=>n+Math.min(g.count,...t.agents.map(i=>distance(p,i))),0);
}

function test(m,key,rules,spec,outline,remaining,menu,avoid,budget,settings){
  const {g,state}=m;
  const ops=menu.filter(d=>d>=1&&d<=5);
  if(menu.includes(6))for(const i of state.agents.keys())ops.push(-1-i);
  if(!ops.length||!budget.walks)return;
  const limit=Math.min(12000,budget.search,Math.floor(budget.edges/ops.length));
  if(!limit)return;
  const before=budget.edges;
  budget.walks--;
  const estimate=settings.flatEffects?directCost(g):
    estimator(g,rules,key,spec,outline,remaining,settings.serialEffects);
  const result=firstGoal(t=>wins(g,t)).search(state,ops.map(command=>({command,project(s){
    budget.edges--;
    const r=projection(g,s,command,rules[s.turn]);
    if(!r.risk&&r.state!==s)return {state:r.state};
  }})),{identify,remaining,limit,estimate,avoid:t=>avoid?.has(t.command)});
  budget.search-=result.expanded;
  const costs={expanded:result.expanded,edges:before-budget.edges};
  const path=result.paths[0]?.path;
  if(!path?.length || !wins(g,path.at(-1).edge.state))return {costs};
  const states=path.map(x=>x.edge.state);
  const phases=[];
  let prev;
  for(const [k,t]of [state,...states].entries()){
    const a=frontierFor(g,t,key,spec,outline);
    const signature=[...a.facts].join(' ');
    if(prev!==signature)phases.push({after:k,facts:[...a.facts]});
    prev=signature;
  }
  return {costs,plan:{path:path.map(x=>x.command),intent:'complete',
    ...(settings.revalidate&&{footprint:states.map(identify)}),
    assumptions:rules.map((law,i)=>m.candidates[i].indexOf(law)),
    uncertain:m.live.some(x=>x.length>1),phases:{effect:key,spec,outline,changes:phases,work:costs},
    ...((settings.exportEvidence||settings.exportAccess)&&{foreseen:states})}};
}

export function realizeTransfer(m,focus,rules,remaining,menu,avoid,budget,q,settings,report) {
  if(!budget.walks||!budget.search||!budget.edges||remaining<2)return;
  report.offered={targets:focus.missing.length,participants:m.state.agents.length,
    charges:m.state.crates.length,mechanisms:m.state.mirrors.length};
  const alternatives=locate(m,focus,menu,budget);
  if(!alternatives?.length)return;
  const key=alternatives[0];
  const spec=requirements(m.g,m.state,key);
  // Physical simulation can proceed without an independent continuity
  // audit. Withdrawal of that audit alone must not block a route.
  const outline=composeObligations(q,spec.initial,spec.operators,spec.goal,{acceptUnreviewed:true});
  Object.assign(report,{alternatives,key,spec,outline});
  if(!outline)return;
  const attempt=test(m,key,rules,spec,outline,remaining,menu,avoid,budget,settings);
  if(attempt)report.work=attempt.costs;
  return attempt?.plan;
}
