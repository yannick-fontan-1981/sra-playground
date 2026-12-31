// A stock that exists on the scene may not yet be usable. Recompute
// which stores each investment could release. The graph only supplies a
// prospective ranking. All commands still pass through the joint model.
import {topology,reach,reflected} from '../../factors/travel-space.mjs';
import {possiblePlan} from '../../factors/possible-plan.mjs';
import {identify,wins} from '../../factors/processes.mjs';
import {projection} from '../../factors/role-dynamics.mjs';

function graph(g,s,budget) {
  if(g.count>1024||budget.tests<2*g.count)return;
  budget.tests-=2*g.count;
  const dry=topology({...g,water:g.water.map((x,i)=>x&&!s.bridges.includes(i))},true);
  const start=dry[s.agents[0]],end=dry[g.sites[0]];
  if(start<=0||end<=0||end===start||s.agents.some(a=>dry[a]!==start)||
    g.sites.some(a=>dry[a]!==end))return;
  const supply=new Map();
  for(const i of s.crates)if(dry[i]>0)supply.set(dry[i],(supply.get(dry[i])??0)+1);
  const stock=supply.get(start)??0;
  if(!stock||stock===s.crates.length)return;
  const cuts=[];
  for(let i=0;i<g.count;i++)if(g.water[i]&&!s.bridges.includes(i)&&!g.wall[i]){
    const near=[...new Set(g.step.slice(1,5).map(t=>dry[t[i]]).filter(x=>x>0))];
    if(near.length>1)cuts.push({i,near});
  }
  if(!cuts.length||cuts.length>64)return;
  return {dry,start,end,supply,stock,cuts};
}

function demand({dry,start,end,cuts},total,q){
  // Incidences are participants of the quotient. Only the individual
  // gaps that can connect two dry components in one operation are priced.
  const labels=[],links=[],ids=new Map(),prices=[];
  function id(k,cost) {
    if(!ids.has(k)){ids.set(k,ids.size);prices.push(cost);}
    labels.push(ids.get(k));
    return labels.length-1;
  }
  for(const {near,i} of cuts){
    const site=id(-1-i,1);
    for(const n of near){
      const bank=id(n,0);
      links.push([bank,site],[site,bank]);
    }
  }
  if(!ids.has(start)||!ids.has(end))return;
  const answer=q.ask('walk.batches',{
    'cell.links':links,'cell.bank':labels,'bank.toll':prices,
    'bank.origin':ids.get(start),'bank.destination':ids.get(end),'supply.stock':[total]
  },'cost-of-connecting-separated-stores');
  if(answer.value?.[0]>0&&Number.isSafeInteger(answer.carry))return answer.carry;
}

export function replenishment(m,q,budget,options={}){
  const {g,state:s}=m;
  if(!g.sites.length||!s.agents.length||!s.crates.length||s.crates.length>8||
    g.sites.length!==s.agents.length||!g.water.some(Boolean))return;
  const banks=graph(g,s,budget);
  if(!banks)return;
  const {dry,start,end,stock,supply,cuts}=banks;
  const required=demand(banks,s.crates.length,q);
  if(!required||stock>=required)return;
  const queue=[{zone:start,past:[start],via:[],funds:stock}];
  const visited=new Set([String(start)]);
  for(const {zone,past,via,funds} of queue){
    if(zone===end)return {dry,required,stock,chain:via};
    if(funds<=0||via.length>=required)continue;
    const edges=new Map();
    for(const row of cuts){
      if(!budget.tests)return;
      budget.tests--;
      if(!row.near.includes(zone))continue;
      for(const far of row.near)if(!past.includes(far)){
        if(!edges.has(far))edges.set(far,[]);
        edges.get(far).push(row.i);
      }
    }
    for(const [far,sites] of edges){
      const next=past.concat(far);
      const key=far+'/'+next.slice().sort((x,y)=>x-y);
      if(visited.has(key))continue;
      if(visited.size>=64)return;
      visited.add(key);
      const gain=options.fixedStock?0:supply.get(far)??0;
      queue.push({zone:far,past:next,via:via.concat({from:zone,to:far,sites,
        prior:past,available:funds,gain}),funds:funds-1+gain});
    }
  }
}

function realize(g,s,stage,regions,menu,budget,settings){
  const before=i=>stage.prior.includes(regions[i]),options=[];
  for(const target of stage.sites){
    for(let d=1;d<5;d++){
      const pre=g.step[d][target],p=pre<0?-1:g.step[d][pre];
      if(before(pre)&&before(p))options.push({target,from:pre,stand:p});
    }
    if(!menu.includes(5)||settings.localDeposit)continue;
    for(const [i,f] of g.reflectors.entries()){
      const dirs=f.directions;
      if(dirs?.length!==2||!before(s.mirrors[i]))continue;
      for(const [j,d] of dirs.entries())for(const {pivot,other} of reflected(g,target,d,dirs[1-j])){
        if(!budget.tests)return;
        budget.tests--;
        if(before(pivot)&&before(other))options.push({target,from:other,pivot,i});
        if(options.length>64)return;
      }
    }
  }
  return options;
}

// Estimate the preparatory effort at the first obligation not yet met.
// A body on the next bank cannot already serve as the current deposit.
// Distances and contacts only rank, they never manufacture a successor.
function estimate(g,chain,settings){
  const shared=new Map(),cap=g.w+g.h;
  const min=(a,f)=>{let n=5*cap;for(const t of a)n=Math.min(n,f(t));return n};
  return state=>{
    let k=0;
    while(k<chain.length&&chain[k].sites.some(i=>state.bridges.includes(i)))k++;
    if(state.crates.length<chain.length-k)return 100*cap;
    const sig=state.bridges.join();
    if(!shared.has(sig)){
      if(shared.size>=32)return 100*cap;
      shared.set(sig,reach({...g,water:g.water.map((w,i)=>w&&!state.bridges.includes(i))},false));
    }
    const dist=shared.get(sig);
    const approach=p=>min(state.agents,x=>dist(x,p));
    const near=p=>min(state.agents,x=>Math.max(0,dist(x,p)-1));
    if(k===chain.length)return 3*g.sites.reduce((n,p)=>n+approach(p),0);
    const stage=chain[k];
    const price=({from,stand,pivot,i})=>{
      const tool=pivot!=null?state.mirrors[i]:0;
      return min(state.crates,c=>{
        const cargo=dist(c,from),moving=pivot!=null?dist(tool,pivot):0;
        const contact=c!==from?near(c):pivot==null?approach(stand):moving?near(tool):0;
        return 4*(cargo+moving)+contact+(pivot==null?0:1);
      });
    };
    const charge=settings.unpricedDeposit?0:min(stage.options,price);
    return (chain.length-k)*4*cap+charge*2;
  };
}

export function invest(m,focus,menu,remaining,avoid,budget,q,limit,settings,inspection){
  const {g,state:s}=m;
  if(focus.role!=='agents'||q.cost.branches+8>limit||!budget.walks||!budget.edges||!budget.search||
    !g.sites.length||!g.sites.every(p=>focus.sites.includes(p))||m.live.length>8||
    m.live.some(row=>!row.length||row.length>16))return;
  const paid=budget.tests;
  const demand=replenishment(m,q,budget,settings);
  if(!demand)return;
  const {dry,stock,required,chain}=demand;
  const resources={stock,required,chain};
  if(inspection)inspection.resources=resources;
  for(const stage of chain){
    const options=realize(g,s,stage,dry,menu,budget,settings);
    if(!options?.length)return;
    stage.options=options;
  }
  resources.checks=paid-budget.tests;
  if(settings.observeInvestment)return;
  const actions=menu.filter(x=>x>=1&&x<=5);
  const result=possiblePlan(s,m.live,{
    identify,goal:x=>wins(g,x),
    actions:x=>menu.includes(6)?actions.concat(x.agents.flatMap((_,i)=>i===x.turn?[]:[-1-i])):actions,
    allow:(s,d,first)=>!first||!avoid?.has(d),
    depends:(s,op)=>op>0&&op<=4?s.turn:undefined,
    project:(s,op,law)=>projection(g,s,op,law??{}),
    estimate:estimate(g,chain,settings)
  },{remaining,limit:Math.min(budget.search,6000),transitions:Math.min(budget.edges,100000),retainStates:true});
  const {meter,supported,path,projections}=result;
  resources.meter=meter;
  budget.search-=meter.expanded;
  budget.edges-=meter.steps;
  budget.walks--;
  if(!path?.length)return;
  resources.spending=projections.flatMap((t,i)=>
    t.bridges.filter(p=>!(projections[i-1]??s).bridges.includes(p)).map(p=>({after:i+1,at:p})));
  return {path,phases:{resources},foreseen:projections,
    ...(settings.revalidate&&{footprint:projections.map(identify)}),
    intent:'complete',uncertain:result.status==='conditional',gap:'support',
    assumptions:supported.map((row,i)=>m.candidates[i].indexOf(row[0]))};
}
