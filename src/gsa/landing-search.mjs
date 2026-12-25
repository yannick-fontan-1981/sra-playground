import {adjacent,opposite,ways} from './portal-floors.mjs';

export const name=s=>[s.z,s.p,s.entry].join('/');
export const arrived=(m,s)=>s.z===m.goal.z&&s.p===m.goal.p&&!s.entry;
export function region(m,s){
  const chart=m.maps.get(s.z);
  if(!chart)return;
  const at=s.entry?adjacent(m,s.p,s.entry):s.p;
  const component=chart.region.get(at);
  if(component!=null)return s.z+'/'+component;
}
export function transition(m,s,d){
  if(!d)return {s:m.initial,kind:'restart'};
  const f=m.maps.get(s.z);
  if(!f)return;
  const at=f.links.get(s.p),q=adjacent(m,s.p,d),next=f.links.get(q);
  if(s.entry){
    // A return goes to the paired landing, before any test on the cell
    // behind the actor. One further exit is necessary to regain the floor.
    if(d===opposite[s.entry]&&at)return {s:{z:s.z+at.dz,p:s.p,entry:d},kind:'return'};
    if(d!==s.entry||!f.land.has(q))return {s,kind:'blocked'};
    return {s:{z:s.z,p:q,entry:0},kind:'leave'};
  }
  if(next&&next.dir===opposite[d]){
    const z=s.z+next.dz,other=m.maps.get(z);
    if(other&&!other.links.has(q))return {s,kind:'blocked'};
    return {s:{z,p:q,entry:d},kind:'transfer'};
  }
  if(f.land.has(q))return {s:{z:s.z,p:q,entry:0},kind:'walk'};
  return {s,kind:'blocked'};
}
export const attempt=(s,d)=>name(s)+'|'+d;
export function reachable(m,start,goal,limit){
  const seen=new Set([name(start)]),queue=[{s:start,path:[]}],frontier=[];
  for(const {s,path} of queue){
    if(goal(s))return {path,frontier};
    if(path.length>=limit)continue;
    for(const d of ways){
      if(m.denied?.has(attempt(s,d)))continue;
      const z=transition(m,s,d);
      if(!z||z.kind==='blocked')continue;
      const id=name(z.s);
      if(seen.has(id))continue;
      seen.add(id);
      const t={s:z.s,path:path.concat(d)};
      if(m.maps.has(z.s.z))queue.push(t);
      else frontier.push({...t,from:s});
    }
  }
  return {frontier};
}
export function itinerary(m,start,limit){
  const {path,frontier}=reachable(m,start,s=>arrived(m,s),limit);
  if(path)return {path,complete:true};
  const probes=[];
  for(const t of frontier){
    // Simulate a return without copying the unseen map. The first step
    // restores the known side of this landing, not the old position.
    const home={z:t.from.z,p:t.s.p,entry:opposite[t.s.entry]};
    const ret=reachable(m,home,s=>name(s)===name(start),limit).path;
    const [i,j]=[t.s.p%m.n,Math.floor(t.s.p/m.n)];
    const approach=Math.abs(i-m.goal.p%m.n)+Math.abs(j-Math.floor(m.goal.p/m.n));
    const back=ret?[home.entry,...ret]:null;
    const charge=t.path.length+(back?.length??limit);
    const current=m.maps.get(t.from.z);
    const exit=adjacent(m,t.s.p,t.s.entry);
    const support=current.land.has(exit);
    // Axial continuity opposite an approach is a prior on the unseen
    // landing. Its absence is uncertainty, never a wall on another floor.
    // Price that risk at a traversal of the visible map. A cost-only
    // ablation uses the same frontier and the same search.
    const uncertainty=m.continuity!==false&&!support?2*(m.n-1):0;
    const score=t.path.length+approach/(2*m.n)+uncertainty+(charge>limit?2:0);
    probes.push({path:t.path,landing:t.s,back,support,score});
  }
  probes.sort((a,b)=>a.score-b.score);
  if(probes.length)return {...probes[0],alternatives:probes.length,complete:false};
}
// A rounded strip is consistent with a range of budgets. Before its first
// change the upper end is unbounded. A blocked step can still narrow it.
export function measureAllowance(range,width,spent,shown){
  const loss=width-shown;
  if(loss<0||loss>=width)return;
  const low=Math.max(range.low,Math.floor(width*spent/(loss+1))+1);
  const high=Math.min(range.high,loss?Math.floor(width*spent/loss):Infinity);
  if(low<=high)return {low,high};
}
export function forecastBar(range,width,spent){
  const fill=v=>v===Infinity?width:Math.max(0,width-Math.floor(width*spent/v));
  return [fill(range.low),fill(range.high)];
}
