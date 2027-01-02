// Derive a concurrent demand from the current effect graph. A terminal
// site may itself depend on a resource still being provided elsewhere.
// This is a necessary lower bound in the projected world, not an assertion
// that the current reading is the only one possible.
import {applies,quantifiers} from '../../factors/cohorts.mjs';

export function requirements(x,pay){
  const {state:s,marks,pool:p}=x;
  if(!p.conditions.length||!p.gates.length||!marks.length)return [];
  if(!pay(marks.length+p.gates.length+p.conditions.length+s.agents.length))return;
  const goals=new Set(marks.map(t=>t.site));
  if(goals.size!==marks.length||goals.size>s.agents.length||
      marks.some(t=>t.role!=null&&t.role!=='agent'))return [];
  const free=s.agents.length-goals.size;
  const gates=new Map(p.gates.map(t=>[t.i,t]));
  const requests=[];
  for(const c of p.conditions){
    if(!pay(c.gates.length+c.plates.length))return;
    const linked=c.gates.filter(i=>goals.has(i)).map(i=>gates.get(i));
    if(!linked.length||linked.some(t=>!t||typeof t.reversed!=='boolean'||t.submerged||t.layered)||c.participants||c.pair)continue;
    if(!quantifiers.includes(c.op)||c.op==='constant')continue;
    const n=c.plates.length;
    if(!n||new Set(c.plates).size!==n)continue;
    if(!pay((n+1)*(linked.length+1)))return;
    const fixed=c.plates.filter(i=>goals.has(i)).length;
    const counts=[];
    for(let i=fixed;i<=n;i++)if(linked.every(t=>applies(c.op,i,n)!==!!t.reversed))
      counts.push(i);
    if(!counts.length)continue;
    const required=counts[0]-fixed-free;
    if(required<=0)continue;
    const sites=c.plates.filter(i=>!goals.has(i));
    const allocation=required===sites.length;
    const occupants=[...s.mirrors,...s.crates,...s.threats,...(s.covered??[])];
    if(!pay(occupants.length+sites.length))return;
    const held=new Set(occupants),occupied=sites.filter(i=>held.has(i));
    requests.push({conditions:linked.map(q=>q.i),sites,counts,fixed,free,required,allocation,
      occupied,shortfall:Math.max(0,required-occupied.length)});
  }
  return requests;
}
