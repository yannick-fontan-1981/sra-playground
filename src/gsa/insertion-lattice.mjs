// Infer a uniform cell pitch from the interior of an outlined field.
// A cap at a U's back can be made of the same material as a traversable
// strip. The attachment, not the ink, determines the hypothesis.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';
const majority=a=>{
  const f=new Map();
  for(const v of a)f.set(v,(f.get(v)??0)+1);
  return [...f].sort((a,b)=>b[1]-a[1])[0]?.[0];
};
export function translate(m,q,dx,dy,wrap=false){
  let x=q%m.w+dx,y=Math.floor(q/m.w)+dy;
  if(wrap){x=(x+m.w)%m.w;y=(y+m.h)%m.h}
  return x<0||y<0||x>=m.w||y>=m.h?-1:y*m.w+x;
}
export const square=(m,q)=>[-1,0,1].flatMap(y=>[-1,0,1].map(x=>translate(m,q,x,y)));
export function readCells(m,rows,strict=false){
  const g=orientations(rows,m.basis).next().value.local,v=[];
  for(let i=0;i<m.h;i++)for(let j=0;j<m.w;j++){
    const x=m.x+j*m.p,y=m.y+i*m.p,ink=g[y][x];
    if(strict)for(let a=0;a<m.p;a++)for(let b=0;b<m.p;b++)if(g[y+a][x+b]!==ink)return;
    v.push(ink);
  }
  return v;
}
export const vectors=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
function furniture(m,v){
  m.floor=majority(v);
  if(m.floor===m.wall)return;
  const rest=new Set(),blocked=new Set();
  for(const [q,c] of v.entries()){
    if(c===m.wall)blocked.add(q);
    else if(c!==m.floor)rest.add(q);
  }
  const sockets=[];
  for(const q of v.keys()){
    if(v[q]!==m.floor)continue;
    for(const [x,y] of vectors.slice(1)){
      const centre=translate(m,q,x,y);
      const limbs=[[-y,x],[y,-x],[x-y,y+x],[x+y,y-x]].map(([dx,dy])=>translate(m,q,dx,dy));
      if(!rest.has(centre)||!limbs.every(p=>rest.has(p)&&v[p]===v[limbs[0]]))continue;
      const mouth=translate(m,q,-x,-y,true);
      if(blocked.has(mouth))continue;
      for(const p of [centre,...limbs]){rest.delete(p);blocked.add(p)}
      const band=v[limbs[0]];
      sockets.push({q,mouth,band,need:v[centre]===band?null:v[centre],approach:[x,y]});
      break;
    }
  }
  if(!sockets.length||!blocked.size)return;
  const hazards=[];
  for(const q of [...rest]){
    const mask=square(m,q);
    if(!mask.every(a=>rest.has(a)))continue;
    const ink=majority(mask.map(p=>v[p])),diff=mask.filter(p=>v[p]!==ink);
    if(diff.length!==1)continue;
    const dot=diff[0],dx=dot%m.w-q%m.w,dy=Math.floor(dot/m.w)-Math.floor(q/m.w);
    hazards.push({q,dx,dy,ink,tip:v[dot]});
    for(const a of mask)rest.delete(a);
  }
  const wash=new Map(),actors=[];
  for(const q of rest){
    if(vectors.slice(1).some(([dx,dy])=>v[translate(m,q,dx,dy)]===v[q]&&rest.has(translate(m,q,dx,dy))))
      wash.set(q,v[q]);
    else actors.push({q,ink:v[q]});
  }
  if(!actors.length||actors.length>sockets.length||actors.length>6)return;
  if(actors.some(a=>!sockets.some(t=>t.need==null||t.need===a.ink||[...wash.values()].includes(t.need))))return;
  const base=v.slice();
  for(const t of actors)base[t.q]=m.floor;
  for(const t of hazards)for(const q of square(m,t.q))base[q]=m.floor;
  const s={actors,hazards};
  return Object.assign(m,{s,initial:s,base,sockets,wash,blocked});
}
export function outline(rows){
  const rims=geometricComponents(rows).filter(({bbox:[x,y,a,b],area})=>
    x>0&&y>0&&a-x>12&&b-y>12&&area===2*(a-x+b-y));
  if(!rims.length)return;
  for(const {basis,axes,local:g} of orientations(rows)){
    const line=g[0],frame=line[0];
    if(!line.every(v=>v===frame)||g[1][1]===frame)continue;
    const hud=g.findLastIndex(t=>t[0]===frame&&t.every(v=>v===frame));
    if(hud<g.length*.6||hud===g.length-1)continue;
    const labels=g.slice(hud+1).find(t=>t.some(v=>v!==t[0]));
    if(!labels||labels.findIndex(v=>v!==labels[0])>=labels.length/4)continue;
    for(const rim of rims){
      let [a,b,u,v]=rim.bbox;
      if(basis.swap)[a,b,u,v]=[b,a,v,u];
      if(basis.reverseX)[a,u]=[g[0].length-1-u,g[0].length-1-a];
      if(basis.reverseY)[b,v]=[g.length-1-v,g.length-1-b];
      const x=a+1,y=b+1,width=u-x,height=v-y;
      if(v>=hud||!g[b].slice(a,u+1).every(c=>c===rim.color))continue;
      for(const p of range(Math.min(width,height)).reverse().filter(k=>k>=2&&width%k===0&&height%k===0)){
        const m={x,y,p,w:width/p,h:height/p,wall:g[1][1],basis,axes};
        if(m.w<5||m.h<5)continue;
        const cells=readCells(m,rows,true);
        if(cells&&furniture(m,cells))return m;
      }
    }
  }
}
export function depict(m,s){
  const cells=m.base.slice();
  for(const t of s.hazards){
    for(const q of square(m,t.q))cells[q]=t.ink;
    cells[translate(m,t.q,t.dx,t.dy)]=t.tip;
  }
  // The controlled patch remains on top at first contact, before
  // the loss animation and the actual return to the initial field.
  for(const a of s.actors)cells[a.q]=a.ink;
  return cells;
}
export function signature(m,v){
  return v.flatMap((c,q)=>m.base[q]!==c?[[q,c]]:[]);
}
