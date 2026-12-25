import {terminal,body,centreOf} from './centroid-field.mjs';
import {overlay,sameMask} from './centroid-paint.mjs';

const anchor=[[0,0],...terminal];
export const span=([x,y],[a,b])=>Math.max(Math.abs(a-x),Math.abs(b-y));
export const distance=([x,y],[a,b])=>Math.abs(a-x)+Math.abs(b-y);
// Sum of the two contact footprints. The inside of an outlined socket is
// receptive, too. A paint patch has the smaller, filled silhouette.
export function contact(p,q,socket=false){
  const k=socket?1:0;
  return span(p,q)<=4+k&&distance(p,q)<=6+k;
}
export function domains(m){
  const n=m.w*m.h;
  m.port=new Uint8Array(n);m.free=new Uint8Array(n);
  m.samples=[];
  const hard=new Uint8Array(n),solid=new Uint8Array(n);
  const g=m.initial;
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){
    const c=g[y][x],p=y*m.w+x;
    hard[p]=+(m.wall===c);
    if(hard[p])solid[p]=1;
    // A pigment can have a second role in a small target. Differentiate
    // continuous obstacles from the separated diagonal strokes.
    else if(m.solids.has(c)&&[g[y-1]?.[x],g[y+1]?.[x],g[y][x-1],g[y][x+1]].includes(c))
      solid[p]=1;
  }
  const jump=Math.max(2,Math.floor(Math.min(m.w,m.h)/16));
  for(let y=2;y<m.h-2;y++)for(let x=3;x<m.w-2;x++){
    const p=y*m.w+x;
    if(!anchor.some(([u,v])=>hard[p+u+v*m.w])){
      m.port[p]=1;
      if((x-3)%jump===0&&(y-2)%jump===0)m.samples.push([x,y]);
    }
    if(!body.some(([u,v])=>solid[p+u+v*m.w]))m.free[p]=1;
  }
  m.s.spent=[];
  m.visited=0;
  return m;
}
export const legal=(m,p)=>p[0]>=3&&p[0]<m.w-2&&p[1]>=2&&p[1]<m.h-2&&!!m.port[p[0]+m.w*p[1]];
export function accepted(m,s,k){
  const p=centreOf(s,m.groups[k]);
  return m.targets.findIndex(t=>sameMask(s.masks[k],t.mask)&&contact(p,t.p,true));
}
export const fulfilled=(m,s)=>m.groups.every((_,i)=>accepted(m,s,i)>=0);
export function place(m,s,k,i,p){
  const loc=s.loc.with(i,p),t={...s,loc,focus:i};
  const q=centreOf(t,m.groups[k]);
  const j=m.paints.findIndex((r,id)=>!s.spent.includes(id)&&contact(q,r.p));
  if(j>=0){
    t.spent=s.spent.concat(j);
    t.masks=s.masks.with(k,overlay(m.white,s.masks[k],m.paints[j].mask));
  }
  return {s:t,i,k,p,q,consume:j};
}
export function action(m,s,p){
  const j=s.loc.findIndex(a=>span(a,p)<=2),i=j<0?s.focus:j;
  const k=m.groups.findIndex(t=>t.ports.includes(i));
  if(k<0)return;
  const q=centreOf(s,m.groups[k]);
  if(j>=0)return {s:{...s,focus:i},i,k,p,q,consume:-1,kind:'select'};
  const failure={s,i,k,p,q,consume:-1};
  // The public margins can clip a terminal. Keep the complete sum even
  // if this placement would not be chosen for a leg needing a visible handle.
  if(!legal(m,p)&&anchor.some(([x,y])=>m.initial[p[1]+y]?.[p[0]+x]===m.wall))
    return {...failure,kind:'wall'};
  const z=place(m,s,k,i,p);
  if(!m.free[z.q[0]+m.w*z.q[1]])return {...failure,kind:'obstacle'};
  return {...z,kind:'place'};
}
