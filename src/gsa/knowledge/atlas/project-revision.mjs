// Given a set of simultaneous material requirements, a direct estimate
// of travel to the destination can prefer using a crossing that cuts
// off the last remaining source. Replace the estimate, not the physics.
import { rankRoutes,route } from '../../factors/routes.mjs';
import { actions,reach } from '../../factors/travel-space.mjs';
import { layerSearch } from '../../factors/diverse-search.mjs';
import { identify,wins } from '../../factors/processes.mjs';

export function remainingSupply(g,task,approach,options={}) {
  const {line,p,exit,c}=task;
  const dist=reach(g,false),capacity=new Set(line);
  const nearest=(k,xs)=>xs.reduce((d,i)=>Math.min(d,dist(k,i)),g.w+g.h);
  const from=(s,sites)=>s.agents.reduce((v,i)=>Math.min(v,nearest(i,sites)),g.w+g.h);
  const restored=s=>s.crates.includes(p)&&s.agents.every(i=>exit[i]>=0);
  const profile=s=>{
    const free=s.crates.filter(i=>!capacity.has(i));
    const outstanding=line.filter(i=>!s.crates.includes(i));
    // Only the supply actually in deficit on the receiving side
    // needs an earlier visit. Surplus items do not become obligations.
    const outside=free.filter(i=>exit[i]<0);
    const deficit=Math.max(0,outstanding.length-(free.length-outside.length));
    const active=deficit&&!options.ignoreIsolation?outside:free;
    const required=deficit&&!options.ignoreIsolation?deficit:outstanding.length;
    const movement=active.map(i=>nearest(i,line)).sort((a,b)=>a-b)
      .slice(0,required).reduce((n,t)=>n+t,0);
    const near=from(s,outstanding.length?active:c.plates);
    return {missing:outstanding.length,deficit,near,movement};
  };
  const rank=s=>{
    if(restored(s))return approach(s);
    const {missing,deficit,near,movement}=profile(s);
    // Tie breakers only. A lower bound on supplying the seats cannot
    // prove that moving a particular piece will be feasible.
    return g.count+(options.ignoreIsolation?0:(g.w+g.h)*deficit)+
      2*missing+movement+(options.ignoreApproach?0:near);
  };
  const signature=s=>line.map(i=>Number(s.crates.includes(i))).join('');
  return {profile,rank,signature,restored};
}

export function reconsiderProject(m,goal,remaining,menu,avoid,budget,cause,settings,record) {
  const {g,state,live}=m;
  if(!cause?.limit||goal.role!=='agents'||live.some(x=>x.length!==1)||
    !budget.walks||!budget.search||!g.gates.some(t=>t.dir&&t.reversed)||
    !g.gates.some(t=>!t.reversed)||state.crates.length<2||g.count>1024||
    g.count>budget.tests)return;
  const weights=rankRoutes(g,state);
  if(!weights.chains.length)return;
  budget.tests-=g.count;
  const relevant=weights.chains.filter(t=>t.line.length<=state.crates.length&&
    !(state.crates.includes(t.p)&&state.agents.every(i=>t.exit[i]>=0)));
  if(relevant.length!==1)return;
  const [task]=relevant;
  const problem=remainingSupply(g,task,weights.toward,settings);
  const rules=live.map(row=>row[0]),ops=actions({...g},state,menu,rules);
  if(!ops.length)return;
  const first=ops.filter(t=>!avoid?.has(t.command));
  const cap=Math.min(12000,budget.search,Math.floor(budget.edges/ops.length));
  const width=Math.min(2**Math.min(task.line.length,8),Math.floor(cap/remaining));
  if(width<1||!first.length)return;
  const target=task.c.plates,assembly=task.line;
  const criterion=settings.previousOrder?weights.formation:problem.rank;
  const group=settings.singleGroup?()=>0:problem.signature;
  const result=settings.originalQueue?
    route({...g},state,rules,remaining,{menu,avoid,order:()=>criterion,singlePass:true,limit:cap}):
    layerSearch(state,s=>s===state?first:ops,s=>wins(g,s),identify,group,criterion,
      remaining,cap,width);
  budget.walks--;
  budget.search-=result.expanded;
  budget.edges-=result.expanded*ops.length;
  Object.assign(record,{cause,scope:'method',preserved:['transitions','credits','live-laws','remaining'],
    changes:[...settings.previousOrder?[]:['order'],...settings.originalQueue?[]:['frontier']],
    refute:'failed-projection',expires:'episode',
    requested:task.p,assembly,target,initial:problem.profile(state),
    width,cap,expanded:result.expanded,transitions:result.expanded*ops.length});
  if(!result.path?.length)return;
  const foreseen=result.path.map(t=>t.edge.state);
  const transfer=foreseen.findIndex(problem.restored);
  const prior=transfer===0?state:foreseen[transfer-1];
  if(transfer>=0)record.transfer={after:transfer+1,precondition:problem.profile(prior),
    prepared:problem.signature(prior),status:'forecast'};
  return {intent:'complete',path:result.path.map(t=>t.command),foreseen,
    footprint:foreseen.map(identify),assumptions:rules.map((t,i)=>m.candidates[i].indexOf(t)),
    uncertain:false,phases:{reconsideration:record}};
}
