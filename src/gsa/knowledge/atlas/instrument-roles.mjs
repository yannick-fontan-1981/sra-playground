// What would have to move for a transfer to become useful? An effective
// place for an instrument need not be its current place. A useful landing
// need not be the destination. All contacts are hypothetical until receipt.
import {accessible} from './effect-access.mjs';
import {landingSet,inverseExits} from './landing-region.mjs';
import {reach} from '../../factors/travel-space.mjs';
import {projection} from '../../factors/role-dynamics.mjs';
import {adjacentPreimage,pricedCover} from './motion-supply.mjs';

// Preserve separate demands even when the terminal components are disjoint.
// An approach can use an earlier transfer. Require only an optimistic path
// for the instrument itself. The live simulator checks access and blocking.
export function shiftedEntries(g,s,sites,q,budget,limit,options={}){
  if(!sites.length||sites.length>8||!s.mirrors.length||s.mirrors.length>6||
    g.count>1024||budget.tests<4*g.count)return;
  budget.tests-=4*g.count;
  const {regions,water}=accessible(g,s);
  const groups=new Map();
  for(const p of sites){
    const zone=regions[p];
    if(!(zone>0))return;
    if(!groups.has(zone))groups.set(zone,{zone,members:[],ways:[]});
    groups.get(zone).members.push(p);
  }
  const target=[...groups.values()];
  if(target.some(t=>s.agents.some(p=>regions[p]===t.zone)))return;
  for(const t of target){
    const region=landingSet(g,s,t.members,q,budget,limit);
    if(!region)return;
    for(const [j,k]of s.mirrors.entries()){
      if(regions[k]<=0||regions[k]===t.zone)continue;
      const opt={...g,reflectors:[g.reflectors[j]]};
      for(let p=0;p<regions.length;p++){
        if(regions[p]!==regions[k])continue;
        const entries=inverseExits(opt,{...s,mirrors:[p]},region,budget,options);
        if(!entries)return;
        for(const {source,entry,gates} of entries){
          if(water[source])continue;
          if(t.ways.length>=32)return;
          t.ways.push({j,pivot:p,source,entry,barriers:gates.map(x=>x.i)});
        }
      }
    }
    if(!t.ways.length)return;
  }
  if(target.every(t=>t.ways.some(w=>s.mirrors[w.j]===w.pivot)))return;
  return {target,regions};
}

// Generate one-step suppliers. Moving an instrument may simultaneously
// preserve a support that its carrier would otherwise have to leave.
// Future availability of a contact face is not presumed for execution.
export function supplierFaces(m,target,dist,budget,options={}){
  const {g,state:s}=m;
  const ways=target.flatMap(t=>t.ways);
  const holds=new Set();
  if(!options.skipSupport)
    for(const way of ways)for(const id of way.barriers){
      const gate=g.barrier[id],c=gate?.condition;
      if(!gate?.reversed&&c?.op==='all'&&!c.pair&&!c.participants)
        for(const p of c.plates)holds.add(p);
    }
  const rows=[];
  for(const [j,at]of s.mirrors.entries()){
    const useful=new Set(ways.filter(x=>x.j===j).map(x=>x.pivot));
    if(useful.has(at)||holds.has(at))continue;
    const targets=[...new Set([...useful,...holds])];
    if(!targets.length)continue;
    const candidates=[];
    for(let d=1;d<=4;d++){
      const to=g.step[d][at];
      if(to<0||g.wall[to]||g.water[to]&&!s.bridges.includes(to))continue;
      const progress=targets.filter(p=>dist(to,p)<dist(at,p));
      if(!progress.length)continue;
      for(const [actor,laws]of m.live.entries())for(const law of laws){
        if(!budget.tests)return;
        budget.tests--;
        const pose=adjacentPreimage(g,at,to,d,law);
        if(!pose||g.wall[pose.actor]||g.water[pose.actor]&&!s.bridges.includes(pose.actor)||
          s.agents.some((i,n)=>i===pose.actor&&actor!==n)||s.mirrors.includes(pose.actor)||
          s.crates.includes(pose.actor)||s.threats.includes(pose.actor))continue;
        if(!budget.edges)return;
        budget.edges--;
        const agents=s.agents.slice();agents[actor]=pose.actor;
        const predicted=projection(g,{...s,turn:actor,agents},pose.op,law);
        if(predicted.risk||predicted.state.mirrors[j]!==to)continue;
        const end=predicted.state.agents[actor];
        const approach=dist(s.agents[actor],pose.actor);
        const residual=Math.min(...progress.map(p=>dist(to,p)));
        const replace=holds.has(to)&&pose.actor===to;
        const source=ways.some(w=>w.source===end);
        // Prefer a shorter approach plus residual travel. Break ties by
        // the other obligations discharged in the same transition.
        const price=options.nearOnly?1+approach:3*(1+approach+residual)-Number(replace)-Number(source);
        candidates.push({actor,law:m.candidates[actor].indexOf(law),stand:pose.actor,
          op:pose.op,to,end,replace,source,approach,residual,price});
      }
    }
    if(candidates.length)rows.push({j,at,targets,candidates});
  }
  return rows;
}

export function partition(m,rows,q){
  if(!rows?.length||rows.length>m.live.length)return;
  const fields=rows.map(t=>{
    const best=new Map();
    for(const r of t.candidates)if(!best.has(r.actor)||r.price<best.get(r.actor).price)best.set(r.actor,r);
    return {best,options:[...best].map(([actor,r])=>[actor,r.price])};
  });
  const chosen=q.ask('coupling.distinct',{'coupling.domains':fields.map(f=>[...f.best.keys()])},
    'parallel-contacts').value;
  if(!chosen)return;
  const result=pricedCover({chosen,fields},q);
  if(!result?.chosen)return;
  const contacts=fields.map((field,j)=>field.best.get(result.chosen[j]));
  const laws=m.live.map(row=>row[0]);
  for(const t of contacts)laws[t.actor]=m.candidates[t.actor][t.law];
  return {laws,contacts,cost:result.price};
}

export function directionCost(g,regions,target,dist=reach(g)){
  const far=g.w+g.h;
  function minimum(items,cost){
    let min=5*far;
    for(const item of items)min=Math.min(min,cost(item));
    return min;
  }
  return state=>{
    let value=0;
    for(const {members,zone,ways}of target){
      const outside=state.agents.filter(p=>regions[p]!==zone);
      const missing=members.length-state.agents.length+outside.length;
      if(missing<=0){
        for(const p of members)value+=minimum(state.agents,k=>dist(p,k));
        continue;
      }
      const price=minimum(ways,({j,pivot,source,entry})=>{
        const tool=state.mirrors[j];
        const changes=dist(tool,pivot);
        const touch=tool===pivot?0:minimum(state.agents,a=>dist(a,tool));
        return 3*changes+minimum(outside,a=>dist(a,source))+touch+2*Number(state.agents.includes(entry));
      });
      value+=missing*far+price;
    }
    return 2*value;
  };
}

export function realign(m,goal,menu,q,budget,limit,options={}){
  const {g,state:s}=m;
  if(goal?.role!=='agents'||!goal.missing?.length||!menu.includes(5)||!s.mirrors.length||
    !menu.includes(6)||!m.live.length||m.live.length>8||!m.live.some(row=>row.length>1)||
    q.cost.branches+7>limit||budget.edges<32||!budget.walks||!budget.search)return;
  const ambiguous=m.live.flatMap((r,i)=>r.length>1?[i]:[]);
  // One uncertain role is already covered by the ordinary joint trials.
  if(ambiguous.length<2&&!options.singlePartner)return;
  if(!options.allowUnbound&&ambiguous.length>s.mirrors.length)return;
  const before={...budget};
  const access=shiftedEntries(g,s,goal.sites,q,budget,limit,options);
  if(!access||q.cost.branches+6>limit)return;
  const {target,regions}=access,dist=reach(g);
  const rows=supplierFaces(m,target,dist,budget,options);
  const answer=partition(m,rows,q);
  if(!answer)return;
  // A partial match cannot justify arbitrary assumptions for the
  // remaining participants. Leave this trial to the previous planner.
  if(!options.allowUnbound&&ambiguous.some(i=>!answer.contacts.some(t=>t.actor===i)))return;
  const proof={kind:'reposition-for-arrival',target,rows,contacts:answer.contacts,
    cost:answer.cost,laws:answer.laws.map((t,i)=>m.candidates[i].indexOf(t)),
    checks:before.tests-budget.tests,simulations:before.edges-budget.edges};
  return {laws:answer.laws,proof,order:()=>directionCost(g,regions,target,dist)};
}
