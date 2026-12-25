import {jointTick,nameOf,openings} from './joint-tick.mjs';

const steps=[1,2,3,4];
const key=(s,d)=>[s.histories.map(a=>a.map(t=>t.d).join('')).join('.'),nameOf(s),d].join(':');
export const edgeId=key;
export function seekTimeline(g,start,budget,options={},forbidden=new Set()){
  // A queue entry is an entire established past, not a set of permanently
  // satisfied buttons. Re-simulate the other actors on every candidate tick.
  const queue=[{s:start,prefix:[],prepared:start.histories.map(a=>a.at(-1).p)}];
  let best,expanded=0,cut=false;
  const cap=options.capacity??g.hud.slots.length;
  for(const job of queue){
    if(job.prefix.length>=Math.min(best?.length??Infinity,budget))continue;
    const frontier=[{s:job.s,path:[]}],seen=new Set(),recorded=new Map();
    for(const t of frontier){
      const paid=job.prefix.length+t.path.length;
      if(paid>=Math.min(budget,best?.length??Infinity))continue;
      if(expanded>=(options.limit??80000)){cut=true;break}
      const {s}=t;
      // Preserve later arrival alternatives at a pulsed service, even
      // when the same positions and opened gates could be reached earlier.
      const pivot=g.portals.find(a=>a.pad===s.p);
      const phases=options.delays??0;
      const id=nameOf(s)+(phases?'/'+t.path.length:'');
      if(seen.has(id))continue;
      seen.add(id);expanded++;
      if(s.histories.length+1<cap&&g.holds.includes(s.p)&&!job.prepared.includes(s.p)&&
          s.track.length&&!forbidden.has(key(s,5))){
        const n=recorded.get(s.p)??0;
        if(n<(pivot?phases+1:1)){
          recorded.set(s.p,n+1);
          const save=jointTick(g,s,5,options);
          if(save.kind==='record')queue.push({s:save.s,prefix:[...job.prefix,...t.path,save],
            prepared:[...job.prepared,s.p]});
        }
      }
      for(const d of steps){
        if(forbidden.size&&forbidden.has(key(s,d)))continue;
        const e=jointTick(g,s,d,options);
        if(e.kind!=='tick')continue;
        if(e.won){
          const proposed=[...job.prefix,...t.path,e];
          if(!best||proposed.length<best.length||
              (proposed.length===best.length&&best.some(t=>t.lost)&&!proposed.some(t=>t.lost)))
            best=proposed;
          break;
        }
        frontier.push({s:e.s,path:t.path.concat(e)});
      }
    }
    if(cut)break;
  }
  return {path:best,expanded,jobs:queue.length,cut};
}
export function chart(g,start,budget,options={},forbidden=new Set()){
  const first=seekTimeline(g,start,budget,options,forbidden);
  if(first.path||!g.portals.length||first.cut||options.delays!=null)return first;
  return seekTimeline(g,start,budget,{...options,delays:4},forbidden);
}
export function services(g,start,path){
  const events=[];
  let old=start;
  for(const [i,e]of path.entries()){
    const t=e.s,prior=openings(g,old),now=openings(g,t);
    const changes=g.doors.flatMap((v,j)=>prior[j]===now[j]?[]:[{
      gate:v.home,to:now[j]?v.away.k:v.home,pad:v.pad,active:now[j]}]);
    const crossings=g.doors.filter(v=>t.p===v.home||t.q===v.home||t.echoes.includes(v.home));
    if(changes.length||e.kind==='record'||e.jumps?.length||crossings.length||e.won){
      events.push({after:i+1,tick:t.tick,active:t.p,echoes:t.echoes,other:t.q,changes,
        crosses:crossings.map(v=>v.home),jumps:e.jumps,phase:t.histories.length,rewind:e.kind==='record',
        won:e.won});
    }
    old=t;
  }
  return events;
}
