import {layouts} from './lattice.mjs';
import {grain,by} from './scene.mjs';
import {ink,bordered} from './notation.mjs';
import {conclusion,value} from './phrases.mjs';
const bounds=(t,u)=>t.bbox.map((x,i)=>x+(i<2?u:-u));
export function framed(s,t,u=grain(s)){
  if(t.a<=2*u||t.b<=2*u||!bordered(s.rows,t.bbox,t.color))return;
  const box=bounds(t,u);
  const born=s.rows[box[1]][box[0]];
  const interior=s.label(box);
  return {box,t,blank:interior?.rectangular&&interior.bbox.join()===box.join()?born:undefined};
}
function rows(frame,axis){
  return [...by(frame.cells,c=>c.p[1-axis]).values()].map(line=>line.sort((a,b)=>a.p[axis]-b.p[axis]));
}
export function framesOf(s){
  const found=[];
  for(const layout of layouts(s)){
    const {space,cells}=layout;
    if(cells.length<4)continue;
    const peers=s.cells.get(space.size.join());
    const extra=peers.filter(t=>!space.members.includes(t));
    if(extra.length<2)continue;
    const candidates=extra.map(t=>framed(s,t)).filter(Boolean);
    if(candidates.length<2)continue;
    const carriers=cells.map(c=>framed(s,c.t));
    if(carriers.some(c=>!c))continue;
    const gaps=carriers.filter(c=>c.blank!=null);
    if(!gaps.length||new Set(gaps.map(c=>c.blank)).size!==1)continue;
    const base=gaps[0].blank;
    const content=({box})=>ink(s.rows,box,base);
    const options=candidates.map(k=>({...content(k),t:k.t})).filter(k=>k.mass);
    if(options.length<2)continue;
    const distinct=new Set(options.map(value));
    if(distinct.size!==options.length)continue;
    const index=new Map(carriers.map(t=>[t.t,t]));
    for(const axis of [0,1])for(const group of rows(layout,axis)){
      if(group.length<4||group.some((c,i)=>i&&c.p[axis]!==group[i-1].p[axis]+1))continue;
      const blanks=group.filter(c=>index.get(c.t).blank!=null);
      if(blanks.length!==1)continue;
      const target=blanks[0];
      if(target===group[0])group.reverse();
      const gap=group.indexOf(target);
      const xs=group.map(c=>c===target?undefined:content(index.get(c.t)));
      if(xs.some(k=>k&&!k.mass))continue;
      const priority=target.group.length===1&&group.filter(c=>c!==target).every(t=>t.base!==target.base);
      if(!xs.at(-1))xs.pop();
      found.push({xs,gap,remaining:gaps.length,options,target:index.get(target.t),priority,axis,space,base});
    }
  }
  return found;
}
export function reading(s,options={}){
  const groups=framesOf(s).map(x=>({...x,answer:conclusion(x.xs,x.options,options)}));
  const active=groups.filter(x=>x.priority);
  const admissible=active.length?active:groups;
  const candidates=admissible.filter(r=>r.answer);
  if(!candidates.length)return;
  const x=candidates[0],t=x.options[x.answer.index].t;
  if(candidates.some(g=>g.options[g.answer.index].t!==t))return;
  return x;
}
