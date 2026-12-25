import {directions} from './law-program.mjs';
import {xyCells} from './pattern-board.mjs';

const tile=(m,x,y)=>y*m.w+x;
const inside=(p,x,y,n)=>x>=p.x&&y>=p.y&&x+n<=p.x+p.w&&y+n<=p.y+p.h;
export const arrived=(m,t)=>inside(m.goal,t.x,t.y,t.n);
export function surface(m){
  const terrain=m.land=new Int32Array(m.w*m.h).fill(-1);
  const mark=(x,y,n=0)=>{if(x>=0&&y>=0&&x<m.w&&y<m.h)terrain[tile(m,x,y)]=n};
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)
    if(m.initial[y][x]===m.floor&&!m.cards.some(c=>inside(c.r,x,y,1)))mark(x,y);
  for(const z of [m.goal,...m.items,...m.stops.map(t=>({
    x:t.x+(t.w-t.n)/2,y:t.y+(t.h-t.n)/2,w:t.n,h:t.n
  })),{...m.s,w:m.s.n,h:m.s.n}])
    for(const [x,y] of xyCells(z.x,z.y,z.w,z.h))mark(x,y);
  // The exposed corners of a halo are paint. Only interpolate buried
  // floor where the two adjacent edges independently support it.
  for(const t of m.stops)for(const i of [-1,1])for(const j of [-1,1]){
    const x=t.x+(i<0?-1:t.w),y=t.y+(j<0?-1:t.h),g=m.initial;
    if(g[y]?.[x]===t.glow&&g[y-j]?.[x]===m.floor&&g[y]?.[x-i]===m.floor)mark(x,y);
  }
  for(const [j,z] of m.gates.entries()){
    for(const [x,y] of [...z.seal,...xyCells(z.x,z.y,z.w)])mark(x,y,1<<j);
  }
  return m;
}
export function fits(m,s,x,y,n){
  if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x+n>m.w||y+n>m.h)return false;
  for(let j=y;j<y+n;j++)for(let i=x;i<x+n;i++){
    const gate=m.land[tile(m,i,j)];
    if(gate===-1||gate&&!(s.open&gate))return false;
  }
  return true;
}
function walk(m,s,d){
  const [i,j]=directions[d],n=s.n;
  for(let step=n;step>0;step-=m.unit/2){
    const x=s.x+i*step,y=s.y+j*step;
    if(fits(m,s,x,y,n))return {...s,d,x,y};
  }
  // A blocked approach tangent to the mouth may dock laterally. The
  // entire slide up to the opening has to remain on traversable ground.
  const t=m.goal,r=m.exit;
  if(r&&n===t.w&&s.x*i+s.y*j+n===t.x*i+t.y*j&&
     (i?r.h>r.w&&Math.abs(t.y-s.y)<=n:r.w>r.h&&Math.abs(t.x-s.x)<=n)){
    const x=t.x-i*n,y=t.y-j*n;
    if(fits(m,s,x,y,n)&&fits(m,s,(x+s.x)/2,(y+s.y)/2,n))return {...s,d,x:t.x,y:t.y};
  }
  return {...s,d};
}
function resize(m,s){
  const n=m.unit/2;
  if(s.n>n)return {...s,n};
  for(const dy of [-n,0])for(const dx of [-n,0]){
    const x=s.x+dx,y=s.y+dy;
    if(fits(m,s,x,y,m.unit))return {...s,x,y,n:m.unit};
  }
  return s;
}
export function destination(m,s){
  if(s.n===m.unit)return s.target;
  return m.stops.findIndex(t=>t.n===s.n);
}
function jump(m,s){
  const i=destination(m,s);
  if(i<0)return s;
  const t=m.stops[i],k=(t.w-s.n)/2;
  const other=m.stops.findIndex((r,j)=>r.n===s.n&&i!==j);
  const target=s.n===m.unit&&other>=0?other:s.target;
  return {...s,x:t.x+k,y:t.y+k,target};
}
// A projectile can cross a channel too narrow for the actor. Examine
// lines through its front independently of the pattern on the keypad.
export function lineOfFire(m,s){
  const [dx,dy]=directions[s.d];
  const hits=[];
  for(const offset of [s.n/2-1,s.n/2]){
    let x=s.x+(dx<0?-1:dx>0?s.n:offset),y=s.y+(dy<0?-1:dy>0?s.n:offset);
    while(x>=0&&y>=0&&x<m.w&&y<m.h){
      const block=m.gates.findIndex((g,j)=>!(s.open&1<<j)&&inside(g,x,y,1));
      if(block>=0){hits.push(block);break}
      const gate=m.land[tile(m,x,y)];
      if(gate===-1||gate&&!(s.open&gate))break;
      x+=dx;y+=dy;
    }
  }
  return hits.length===2&&hits[0]===hits[1]?hits[0]:-1;
}
export function effect(m,s,op){
  let t;
  if(op.d)t=walk(m,s,op.d);
  else if(op.card.effect==='resize')t=resize(m,s);
  else if(op.card.effect==='jump')t=jump(m,s);
  else{
    const j=lineOfFire(m,s);
    t=j<0?s:{...s,open:s.open|1<<j};
  }
  let taken=s.taken;
  for(const [j,p] of m.items.entries())
    if(t.x<p.x+p.w&&t.x+t.n>p.x&&t.y<p.y+p.h&&t.y+t.n>p.y)taken|=1<<j;
  return {...t,mask:op.d?s.mask:0,taken};
}
// Toggling a cell is an involution. Erase superfluous strokes first
// unless that would accidentally execute another known command.
export function draw(m,start,card){
  const difference=m.pads.flatMap((_,i)=>(start^card.mask)&1<<i?[i]:[])
    .sort((i,j)=>Number(!!(start&1<<j))-Number(!!(start&1<<i)));
  const seen=new Set();
  function order(mask,steps){
    if(mask===card.mask)return steps;
    if(seen.has(mask))return;
    seen.add(mask);
    for(const i of difference)if((mask^card.mask)&1<<i){
      const next=mask^1<<i;
      if(next!==card.mask&&m.cards.some(c=>c.mask===next))continue;
      const p=order(next,steps.concat(i));
      if(p)return p;
    }
  }
  return order(start,[]);
}
export function transition(m,s,op){
  if(op.d)return {op,s:effect(m,s,op)};
  const mask=s.mask^1<<op.i;
  const card=m.cards.find(t=>t.mask===mask);
  const t=card?effect(m,s,{card}):{...s,mask};
  return {op,s:t,card};
}
