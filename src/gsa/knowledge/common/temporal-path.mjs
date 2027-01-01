// Movement and projected encounter use the same transition. The phase is
// part of a state, including for a spatial detour with no immediate effect.
import {key,taxicab} from '../../factors/scene.mjs';
import {connect} from './secondary-travel.mjs';
import {mark,shade,render} from './temporal-means.mjs';

function unpack(n){
  const path=[];
  while(n.parent){
    path.push({d:n.d,site:n.site,energy:n.energy,values:render(n.m,n.c),
      changed:n.contact>=0,contact:n.contact,refill:n.refill});
    n=n.parent;
  }
  return path.reverse();
}
const gcd=(a,b)=>b?gcd(b,a%b):a;
function add(q,z){
  let i=q.length;
  while(i>0){
    const p=(i-1)>>1;
    if(q[p].rank<=z.rank)break;
    q[i]=q[p];i=p;
  }
  q[i]=z;
}
function take(q){
  const t=q[0],last=q.pop();
  if(!q.length)return t;
  let i=0;
  while(2*i+1<q.length){
    const a=i*2+1,b=a+1,j=b<q.length&&q[b].rank<q[a].rank?b:a;
    if(q[j].rank>=last.rank)break;
    q[i]=q[j];i=j;
  }
  q[i]=last;
  return t;
}
export function temporalPath(x,model,ctx,allows,options,g,why){
  const {schedule,possible,end,ink,motions}=model,{remaining,cost,menu}=ctx;
  const sites=connect(x,allows,options,g);
  const b=cost.budget,root=key(x.pose),destination=key(x.location);
  const stats=why.search={nodes:0,edges:0,peak:0,stock:0};
  const stop=s=>{why.stop=s};
  if(!sites||!sites.has(root))return stop('unrecognized-position');
  if(!b.walks||!b.search||cost.available<3||!g.spend('formed',1,1))return stop('search-budget');
  b.walks--;
  const horizon=motions.reduce((n,a)=>Math.min(remaining+1,n/gcd(n,a.track.rhythm.period)*a.track.rhythm.period),1);
  const pending=new Set(x.targets.filter(t=>!t.fulfilled&&t!==x.selected&&t!==x.awaiting).map(t=>key(t.location)));
  const seen=new Map(),heap=[];
  let insertion=0;
  const metric=(a,b)=>taxicab(sites.get(a).p,sites.get(b).p)/x.pitch;
  function insert(n){
    if(!cost.assess(0,1+motions.length))return false;
    const {site,m,c,used,fixed,energy,depth}=n;
    const label=[site,m,c,used.join('/'),fixed.join('.'),depth%horizon].join('|');
    const old=seen.get(label);
    if(old?.some(([a,d])=>a>=energy&&d<=depth))return true;
    if(old)old.push([energy,depth]);else seen.set(label,[[energy,depth]]);
    let h=metric(site,destination);
    if(!options.uniformTime&&(m!==end||c!==ink)){
      const future=schedule(depth+1);
      if(!future)return false;
      let best=Infinity;
      for(const [i,op]of motions.entries()){
        if(op.role==='ink'?c===ink:m===end)continue;
        const goal=future[i];
        if(!sites.has(goal))continue;
        best=Math.min(best,metric(site,goal)+metric(goal,destination));
      }
      if(Number.isFinite(best))h=Math.max(h,best);
    }
    // In a depleted state a short path that cannot possibly pay
    // for its next edit competes poorly with a renewable supply.
    // A favourable secondary motion is still possible: rank, never cut.
    if(!options.noResourceGuide&&!options.uniformTime&&energy<h){
      if(!g.spend('comparisons',x.supplies.size*(used.length+1)))return false;
      let via=Infinity;
      for(const id of x.supplies)if(!used.includes(id))
        via=Math.min(via,metric(site,id)+metric(id,destination));
      if(Number.isFinite(via))h=Math.max(h,via);
    }
    n.rank=depth+(options.uniformTime?0:2*h)+insertion++/1000000;
    add(heap,n);
    return true;
  }
  // A fulfilled subgoal can be a trap. Reserve at least the direct
  // distance to *one* still available continuation (or replenishment).
  // This is a buffer, not a guarantee of reachability, and a shortcut
  // can make it overcautious.
  let remainingWork;
  function minimumAfter(){
    let best=Infinity;
    for(const t of x.targets){
      const id=key(t.location);
      if(!pending.has(id))continue;
      if(!g.spend('comparisons',t.example.values.length))return;
      const differs=mark(t.example.values)!==end||shade(t.example.values)!==ink;
      if(!differs)best=Math.min(best,metric(destination,id));
      else for(const {track}of motions){
        if(!g.spend('links',track.rhythm.period))return;
        for(const p of track.rhythm.table)if(sites.has(p))
          best=Math.min(best,metric(destination,p)+metric(p,id));
      }
    }
    return best;
  }
  function feasible(n){
    if(options.noFutureReserve||!pending.size)return true;
    if(!g.spend('comparisons',pending.size+x.supplies.size*(1+n.used.length)))return false;
    remainingWork??=minimumAfter();
    if(remainingWork==null)return false;
    let next=remainingWork;
    for(const id of x.supplies)if(!n.used.includes(id))next=Math.min(next,metric(destination,id));
    if(n.depth+next>remaining||next>n.energy){stats.traps=(stats.traps??0)+1;return false}
    stats.buffer=next;
    return true;
  }
  const initial=x.bar.last;
  const start={site:root,m:mark(x.report.readings),c:shade(x.report.readings),
    fixed:motions.map(()=>-1),energy:initial,depth:0,used:[...x.spent].sort()};
  if(!insert(start))return stop('unfunded-start');
  while(heap.length){
    stats.peak=Math.max(heap.length,stats.peak);
    const t=take(heap);
    if(t.depth>=remaining)continue;
    if(!b.search||g.stats.cuts.length)return stop('search-budget');
    b.search--;stats.nodes++;
    const next=schedule(t.depth+1);
    if(!next)return stop('schedule-cost');
    for(const {d,to}of sites.get(t.site).neighbors){
      if(!cost.assess(0,1+next.length+t.used.length))return stop('edge-budget');
      stats.edges++;
      if(!menu.includes(d)||x.blocked.has(t.site+'/'+d)||pending.has(to))continue;
      const refill=x.supplies.has(to)&&!t.used.includes(to);
      if(t.energy<=0&&!refill){stats.stock++;continue}
      const energy=refill?x.capacity:t.energy-1;
      const contact=next.indexOf(to);
      const outcomes=contact===-1?[{m:t.m,c:t.c}]:possible(t.m,t.c,t.fixed[contact],contact);
      for(const {m,c,fixed}of outcomes){
        const law=fixed!=null?t.fixed.map((u,i)=>i===contact?fixed:u):t.fixed;
        const n={parent:t,d,site:to,m,c,fixed:law,energy,depth:t.depth+1,
          used:refill?t.used.concat(to).sort():t.used,contact,refill};
        if(to===destination){
          if(m===end&&c===ink&&feasible(n))return unpack(n);
          continue;
        }
        if(!insert(n))return stop('edge-budget');
      }
    }
  }
  return stop('no-compatible-meeting');
}
