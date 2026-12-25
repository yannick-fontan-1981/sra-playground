import {column,row} from './drift-panel.mjs';

export const beside=(m,p,d)=>{
  const x=column(m,p)+d;
  return x<0||x>=m.w?null:p+d;
};
export const neighbors=(m,p)=>[beside(m,p,-1),beside(m,p,1),p-m.w,p+m.w].filter(q=>q!=null);
export const wall=c=>'#GPRO'.includes(c);
export const knownOpen=c=>c==='.'||c==='o';
export const tile=(m,s,p)=>s.delta.get(p)??m.map.get(p);
export function start(m){
  const v=m.first;
  m.map=new Map(v.terrain);
  m.initial=m.s={p:v.x,g:v.gravity,delta:new Map()};
  m.v=v;m.history=[];m.rejected=new Set();
  return m;
}
export function visible(m,s,q){
  const d=(row(m,q)-row(m,s.p))*s.g;
  return s.g<0?d>=-4&&d<=6:d>=-5&&d<=5;
}
export function modify(m,s,q){
  const material=tile(m,s,q);
  if(!'GPROo'.includes(material))return;
  const delta=new Map(s.delta);
  delta.set(q,material==='O'?'o':material==='o'?'O':'.');
  if(material==='P')for(const p of neighbors(m,q))
    if(p!==s.p&&tile(m,s,p)==='.')delta.set(p,'P');
  return {p:s.p,g:material==='R'?-s.g:s.g,delta};
}
export function drift(m,s,op){
  const path=[];
  let t=s,material;
  if(op.retract)return {s:m.motion?.before??s,path,retract:true};
  if(op.q!=null){
    material=tile(m,s,op.q);
    t=modify(m,s,op.q);
    if(!t)return;
  }else{
    const next=beside(m,s.p,op.dx);
    if(next==null||wall(tile(m,s,next)))return;
    t={...s,p:next};path.push(next);
  }
  const result=extra=>({s:t,path,material,...extra});
  for(;;){
    const here=tile(m,t,t.p);
    if(here==='!')return result({lost:true});
    if(here==='+')return result({credit:true});
    if(here==null)return result({frontier:true});
    const next=t.p+t.g*m.w,c=tile(m,t,next);
    if(wall(c))return result({support:next});
    t.p=next;path.push(next);
  }
}

// Estimate the signed displacement from persistent landmarks. Check the
// window against a predicted map, including every changed support. In
// unfamiliar space prefer a measured shift to a blind extrapolation.
export function registration(m,s,z,v,distance){
  const start=row(m,s.p),expected=(row(m,z.s.p)-start)*v.gravity;
  const low=z.frontier?Math.max(0,expected-1):0;
  const candidates=[];
  for(let moves=low;moves<=Math.max(14,expected+3,distance??0);moves++){
    const y=start+moves*v.gravity,off=y*m.w;
    let wrong=0,score=0;
    for(const [q,c] of v.terrain){
      const old=tile(m,z.s,q+off);
      if(old==null||q===v.x&&old==='o')continue;
      if(c===old)score+=c==='#'||c==='.'?1:2;
      else wrong++;
    }
    const loss=wrong*10-score+Math.abs(moves-expected)*(z.frontier?1:4)+
      (distance==null?0:Math.abs(moves-distance)*30);
    candidates.push({p:off+v.x,moves,loss,wrong});
  }
  return candidates.sort((a,b)=>a.loss-b.loss)[0];
}
export function acquire(m,z,v,pose){
  const delta=new Map(z.s.delta),off=row(m,pose.p)*m.w;
  let fresh=0;
  for(const [q,role] of v.terrain){
    const p=q+off;
    // An open socket can be concealed by the foreground actor.
    if(q===v.x&&tile(m,z.s,p)==='o')continue;
    if(!m.map.has(p)){m.map.set(p,role);fresh++}
    if(m.map.get(p)===role)delta.delete(p);
    else delta.set(p,role);
  }
  m.s={p:pose.p,g:v.gravity,delta};
  m.v=v;
  return fresh;
}
export const key=s=>s.p+'/'+s.g+'/'+[...s.delta].sort(([a],[b])=>a-b).map(([p,c])=>p+c).join('');
