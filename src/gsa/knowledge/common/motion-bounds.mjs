// Compare obligations with the means currently reachable. Availability
// is relative to a connected component and to a mode of travel.
import {accountFor} from './supply.mjs';
import {expenditure,wet} from './surface-facts.mjs';
import {specialize,range} from './material-roles.mjs';
import {assignment} from '../../factors/diverse-search.mjs';

export function destinations(x,task){
  return task.law.sample!=null?[task.law.sample]:task.law.members.map(i=>x.marks[i].site);
}
export const reaches=(s,sites)=>sites.every(i=>s.agents.includes(i));
// Minimum possible worst individual expense under distinct occupancy.
// For every subset of k goals, k different origins must be able to
// reach at least one of them. The k-th cheapest such origin is a lower
// bound. The maximum over all subsets is attained (Hall's condition).
// Permanent support can be reused, so never sum the individual costs.
export function distinctExpense(rows){
  const n=rows.length,m=rows[0]?.length;
  if(!n||m<n||m>8||rows.some(t=>t.length!==m))throw Error('Invalid allocation');
  let witness;
  for(let mask=1;mask<1<<n;mask++){
    const selected=rows.flatMap((_,i)=>mask&(1<<i)?[i]:[]);
    const values=Array.from({length:m},(_,i)=>Math.min(...selected.map(k=>rows[k][i])));
    const distance=values.slice().sort((a,b)=>a-b)[selected.length-1];
    if(!witness||distance>witness.distance)
      witness={distance,selected,cheaper:values.flatMap((v,i)=>v<distance?[i]:[])};
  }
  return witness;
}

function shortage(g,s,end,ledger){
  const n=end.sites.length,m=s.agents.length;
  if(n<2||m<n||m>8||end.distance>s.crates.length)return;
  // The query is bounded by the number of origins in the assertion.
  const tariff=m*(5*g.count+n)+(1<<n)*m*(m+n);
  if(!ledger.pay(tariff))return;
  const distances=s.agents.map(p=>expenditure(g,s,[p]));
  const rows=end.sites.map(t=>distances.map(d=>d.to(t)?.count??Infinity));
  const {distance,selected,cheaper}=distinctExpense(rows);
  ledger.stats.distinct={previous:end.distance,
    counts:rows.map(r=>r.map(t=>Number.isFinite(t)?t:null)),selected,cheaper,
    minimum:Number.isFinite(distance)?distance:null};
  return distance;
}

export function examine(x,g,agenda,cost,ledger,settings,postpone){
  const s=x.state;
  if(!ledger.pay(10*g.count))return;
  const stock=accountFor(g,s),walk=expenditure(g,s);
  const requests=agenda.filter(t=>!t.law.activate).map(task=>{
    const sites=destinations(x,task);
    const routes=sites.map(p=>walk.to(p));
    const distance=routes.some(t=>!t)?Infinity:Math.max(...routes.map(t=>t.count));
    return {task,sites,distance,routes};
  });
  const end=requests.find(t=>t.task.law.sample==null);
  if(!end||end.sites.length>s.agents.length)return;
  const alternative=requests.filter(t=>t!==end&&t.distance<=stock.available.length)
    .sort((a,b)=>a.distance-b.distance||a.routes[0].steps-b.routes[0].steps);
  if(settings.distinct&&!settings.noSampling&&alternative.length){
    const bound=shortage(g,s,end,ledger);
    if(ledger.stats.cut)return;
    if(bound!=null)end.distance=bound;
  }
  const short=end.distance>s.crates.length;
  const eligible=!settings.noSampling&&alternative.length>0;
  const unsupported=end.distance>0&&!stock.available.length;
  // No local supply is a reason to test, not a proof that distant
  // material cannot move. The competing search keeps its rights.
  const seek=settings.preferSample||settings.checkMissing&&unsupported;
  const active=eligible&&(short||x.pool.interference||seek)?alternative[0]:end;
  if(eligible&&(settings.checkMissing||settings.reconsider||settings.preferSample))
    ledger.stats.investigation={unsupported,local:stock.available.length,
      reachable:alternative[0].distance,offered:active!==end};
  const barriers=[...new Set(active.routes.flatMap(t=>t?.charges.length?[t.charges[0]]:[]))];
  const inventory=settings.pooled?s.crates.length:stock.available.length;
  const pressure=active.distance>inventory;
  const additions=barriers.map(site=>({site,opens:stock.release(site)}));
  const targets=additions.slice().sort((a,b)=>settings.pooled||settings.depleted||!pressure?
    0:b.opens.length-a.opens.length);
  const demand={ends:end.sites,required:Number.isFinite(end.distance)?end.distance:null,
    mode:'walking',otherMechanism:short,inventory,balance:stock.balance,pressure,
    alternatives:alternative.map(v=>v.sites[0]),sites:active.sites,barriers:targets};
  if(x.pool.interference)demand.interference=true;
  ledger.stats.demand=demand;
  const target=targets[0]?.site;
  const use=()=>!settings.noSupport&&target!=null&&
    specialize(x,g,s,stock,target,cost,ledger,settings);
  const request={task:active.task,sites:active.sites,match:undefined,stock,walk,demand,
    further:settings.reconsider&&eligible&&active===end?alternative[0]:null};
  // Binding actors to a walking barrier is useful only on the walking
  // branch. Allow an earlier inquiry to leave that calculation pending.
  if(postpone&&active===end&&target!=null&&!settings.noSupport)
    postpone(()=>{request.match=use()});
  else request.match=use();
  return request;
}

// These distances serve only to rank a physical search. Treating a closed
// gate as traversable can never authorize a step. A diagonal may couple
// two sites at equal radius. Recheck visibility and occupancy in advance.
export function estimates(g,s,sites,exchange,ledger,span=false){
  const links=new Map(),add=(from,to)=>{
    if(!links.has(from))links.set(from,[]);
    links.get(from).push(to);
  };
  if(exchange)for(const [j,p] of s.mirrors.entries()){
    const dirs=g.reflectors[j]?.directions;
    if(!dirs||dirs.length!==2)continue;
    let a=p,b=p;
    for(;;){
      a=g.step[dirs[0]][a];b=g.step[dirs[1]][b];
      if(a<0||b<0||g.wall[a]||g.wall[b])break;
      add(a,b);add(b,a);
    }
  }
  const result=[];
  for(const t of sites){
    const scores=new Int32Array(g.count).fill(-1),queue=[t];
    scores[t]=0;
    const visit=(p,n)=>{
      if(p<0||g.wall[p]||scores[p]>=0||!span&&wet(g,s,p))return;
      scores[p]=n;
      queue.push(p);
    };
    for(const i of queue){
      const linked=links.get(i);
      if(!ledger.pay(4+(linked?.length??0)))return;
      for(let d=1;d<=4;d++)visit(g.step[d][i],scores[i]+1);
      if(linked)for(const j of linked)visit(j,scores[i]+1);
    }
    result.push(scores);
  }
  return result;
}

export function ranker(g,x,need,ctx,ledger,settings){
  const {sites,match}=need;
  const initial=x.state,first=need.demand.barriers[0];
  const exchange=!settings.noExchange&&ctx.menu.includes(5);
  const fixed=estimates(g,initial,sites,exchange,ledger);
  if(!fixed)return;
  const cache=new Map();
  const far=g.w+g.h;
  function approach(z){
    const hash=z.bridges.join()+'|'+z.mirrors.join();
    if(cache.has(hash))return cache.get(hash);
    const initialShape=z.bridges.join()===initial.bridges.join()&&z.mirrors.join()===initial.mirrors.join();
    // The maps are optional guidance. Stop caching before the plan's
    // effect checks would be crowded out by extra spatial hypotheses.
    if(initialShape||cache.size>=32||ctx.cost.budget.edges<g.count*sites.length*8)return fixed;
    const shifts=estimates(g,z,sites,exchange,ledger)??fixed;
    cache.set(hash,shifts);
    return shifts;
  }
  const value=z=>{
    const maps=approach(z);
    const rows=sites.map((p,i)=>z.agents.map(at=>maps[i][at]===-1?
      far+range(g,at,p):maps[i][at]));
    const total=assignment(rows,z.agents.length);
    if(!first||settings.noSupport||z.bridges.includes(first.site)||total<far)return total;
    let distance=far,access=far;
    for(const p of z.crates){
      const r=range(g,p,first.site);
      const a=Math.min(...z.agents.map(q=>range(g,p,q)));
      if(r<distance||r===distance&&a<access){distance=r;access=a}
    }
    return total+distance*3+access+(match?0:1);
  };
  return value;
}
