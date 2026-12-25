import {displacementField,displace} from './displacement-lab.mjs';
import {click,act,range,numberOf} from './law-program.mjs';
import {point} from './plan-points.mjs';

export const initial=g=>({p:g.blocks.map(b=>b.p),u:-1,left:g.meter.length});
export const cells=(g,p,i)=>g.blocks[i].profile.map(k=>k+p[i]);
export const poseKey=s=>s.p.join()+'/'+s.u;
export function fitPacking(rows){
  const field=displacementField(rows);
  if(!field)return;
  const {W,n,blocks,goal}=field;
  if(new Set(blocks.map(t=>t.ink)).size!==blocks.length)return;
  const target=blocks[0];
  // A missing corner in a piece is available to its neighbours. A missing
  // corner inside a recessed dock may still be reserved by that dock.
  const gate=new Set(),walk=new Set(field.walk);
  for(let y=0;y<target.h;y+=n)for(let x=0;x<target.w;x+=n){
    const p=goal+y*W+x;
    if(!walk.has(p)&&!field.gate.has(p))return;
    gate.add(p);walk.delete(p);
  }
  if(blocks.some(b=>b.profile.some(k=>!walk.has(k+b.p))))return;
  const x=[...walk].map(p=>p%W),y=[...walk].map(p=>Math.floor(p/W));
  if((1+(Math.max(...x)-Math.min(...x))/n)*(1+(Math.max(...y)-Math.min(...y))/n)!==walk.size)return;
  // Infer the allowance from a regular, separate strip rather than from
  // the caller's intervention budget or the campaign progress ruler.
  const candidates=[];
  for(let j=0;j<Math.min(...y);j++){
    const row=rows[j],runs=[];
    for(let k=0;k<W;){
      const v=row[k];let end=k+1;
      while(end<W&&row[end]===v)end++;
      if(v===target.ink)runs.push({x:k,y:j,n:end-k,ink:v});
      k=end;
    }
    if(runs.length>blocks.length&&runs.every((t,i)=>t.n===runs[0].n&&
      t.x===runs[0].x+i*(runs[1].x-runs[0].x)))candidates.push(runs);
  }
  if(candidates.length!==1)return;
  return {...field,walk,gate,meter:candidates[0],contour:field.gate,domain:[...walk,...gate]};
}
export function owner(g,s,[x,y]){
  return g.blocks.findIndex((b,i)=>cells(g,s.p,i).some(p=>{
    const dx=x-p%g.W,dy=y-Math.floor(p/g.W);
    return dx>=0&&dy>=0&&dx<g.n&&dy<g.n;
  }));
}
export function translation(g,p,i,d){
  const shift=g.dirs[d-1],from=cells(g,p,i),to=from.map(q=>q+shift);
  const freed=from.filter(q=>!to.includes(q)),needs=to.filter(q=>!from.includes(q));
  const denied=needs.filter(q=>!g.walk.has(q)&&(i!==0||!g.gate.has(q)));
  const blockers=[];
  for(const [j,b] of g.blocks.entries())if(i!==j&&b.profile.some(o=>needs.includes(p[j]+o)))blockers.push(j);
  const allowed=!denied.length&&!blockers.length;
  const next=allowed?p.slice():p;
  if(allowed)next[i]+=shift;
  return {allowed,freed,needs,denied,blockers,next};
}
export function alternatives(m,s){
  if(m.cycle.has(s.u))return [m.cycle.get(s.u)];
  const possible=range(m.g.blocks.length);
  // The next unseen edge must not close a shorter cycle or steal
  // a predecessor already observed in the same selection wheel.
  return possible.filter(i=>{
    if(s.u<0)return true;
    for(const [from,to] of m.cycle)if(from>=0&&to===i)return false;
    let a=i;
    for(let k=1;k<possible.length;k++){
      if(a===s.u)return false;
      if(!m.cycle.has(a))break;
      a=m.cycle.get(a);
    }
    return true;
  });
}
export function predictPacking(m,c){
  const {g,state:s}=m,d=numberOf(c);
  if(d===7)return {s:initial(g),raw:'restart',poses:initial(g).p,selection:[-1],won:false,left:g.meter.length};
  const hit=d===6?owner(g,s,[c.data.x,c.data.y]):-1;
  const selection=d===5?alternatives(m,s):[hit>=0?hit:s.u];
  const move=d<=4&&s.u>=0?translation(g,s.p,s.u,d):undefined;
  const poses=move?.next??s.p,left=s.left-1,won=poses[0]===g.goal;
  const raw=won?'arrival':!left?'exhausted':move?.allowed?'translated':d<=4?'refused':d===6&&hit<0?'empty':'selected';
  const next=raw==='exhausted'?initial(g):{p:poses,u:selection.length===1?selection[0]:null,left};
  return {s:next,raw,poses,selection,move,won,left};
}
export function route(g,s,budget,limit=210000,veto){
  return displace(g,Math.min(budget,s.left),limit,false,veto?{...s,veto}:s);
}
export function explain(g,s,path){
  const freed=new Map(),events=[];
  let p=s.p;
  for(const [i,t]of path.entries()){
    if(!t.d)continue;
    const e=translation(g,p,t.u,t.d);
    if(!e.allowed||e.next.join()!==t.p.join())throw Error('Uncertified path through bodies');
    const after=e.needs.flatMap(site=>freed.has(site)?[{site,...freed.get(site)}]:[]);
    for(const site of e.needs)freed.delete(site);
    for(const site of e.freed)freed.set(site,{at:i+1,by:t.u});
    events.push({at:i+1,body:t.u,d:t.d,freed:e.freed,needs:e.needs,after});
    p=e.next;
  }
  return events;
}
export function command(m,t){
  return t.d?act(m.axes[t.d-1]):click(m.point(point(t.select,m.g.W,m.g.n)));
}
