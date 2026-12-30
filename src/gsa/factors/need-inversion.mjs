// Backward question over the current episode. Test the null hypothesis
// that each object could stay in place, even in an optimistic world.
// Each receiver may move independently and all gates may open in that
// world. Failure there is evidence for a requirement, success is not
// evidence for an executable plan.
const unique=xs=>[...new Set(xs)];
const receivers=c=>unique([...(c.common?.flat()??[]),...(c.assignments??[]).map(([i])=>i)]);
export function outcomeRoles(domain){
  const members=unique(domain.goals.flatMap(receivers));
  if(!members.length||domain.goals.some(g=>!receivers(g).length))return;
  const candidates=domain.groups.flatMap((row,i)=>members.every(m=>row.includes(m))?[i]:[]);
  if(candidates.length!==1)return;
  const mode=candidates[0];
  return {members,mode,controlled:domain.groups[mode]};
}
export function debit(meter,k=1){
  if(meter.work+k>meter.relations){meter.cut=true;return false}
  meter.work+=k;return true;
}
export function rangeOf(d,member,start,meter,blocked=-1,until){
  const seen=new Set([start]);
  for(const x of seen){
    if(until?.has(x))return seen;
    if(!debit(meter,d.actions.length))return;
    for(const a of d.actions){
      const y=d.steps[member][a]?.[x];
      if(y>=0&&y<d.count&&y!==blocked)seen.add(y);
    }
  }
  return seen;
}
function possible(d,reach){
  return d.goals.some(g=>
    (g.assignments??[]).every(([i,sites])=>sites.some(x=>reach.get(i).has(x)))&&
    (g.common??[]).every(row=>[...reach.get(row[0])].some(x=>row.every(i=>reach.get(i).has(x)))));
}
// A separating site may depend on the recipient and on the direction
// of the controls. A different candidate placement asks the same
// question lazily. There is no all-pairs table and no persistent cache.
export function invertAccess(d,s,roles,meter){
  const cache=new Map(),{members,controlled,mode}=roles;
  function projected(avoid=-1){
    if(cache.has(avoid))return cache.get(avoid);
    const reach=new Map();
    for(const i of members){
      const set=rangeOf(d,i,s.places[i],meter,avoid);
      if(!set)return;
      reach.set(i,set);
    }
    const result={possible:possible(d,reach)};
    if(avoid<0)result.sites=new Set([...reach.values()].flatMap(t=>[...t]));
    cache.set(avoid,result);
    return result;
  }
  const all=projected();
  if(!all?.possible)return;
  const crosses=x=>all.sites.has(x)&&projected(x)?.possible===false;
  const guards=d.rules.filter(r=>r.targets.some(t=>all.sites.has(t.site)));
  const sites=new Set(all.sites);
  for(const r of guards)for(const x of r.sources)sites.add(x);
  const needs=[];
  for(const [i,site] of s.places.entries()){
    if(controlled.includes(i)||!sites.has(site))continue;
    if(crosses(site))needs.push({effect:'release',site,occupant:i});
    if(meter.cut)return;
  }
  // A role is still only a candidate. Its current location or a
  // reachable effect must intersect a prerequisite of this objective.
  const modes=new Set([mode]);
  for(const [m,row] of d.groups.entries()){
    if(m===mode)continue;
    for(const i of row){
      const reachable=rangeOf(d,i,s.places[i],meter,-1,sites);
      if(!reachable)return;
      if([...reachable].some(x=>sites.has(x))){modes.add(m);break}
    }
  }
  return {needs,guards,modes,crosses,sites:all.sites};
}
