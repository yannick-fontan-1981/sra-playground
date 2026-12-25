// An outline is a negative copy of a footprint. The badge and the contact
// stroke live inside the body. They never punch a hole in its support mask.
import {orientations} from './visual-axes.mjs';
import {components} from './terrain-panel.mjs';
import {range} from './law-program.mjs';

export const dirs=[1,2,3,4];
export const opposite=[0,2,1,4,3];
export const xy=(m,q)=>[m.ox+(q%m.w-1)*m.pitch,m.oy+(Math.floor(q/m.w)-1)*m.pitch];
export function centre(m,a,q){
  const [x,y]=xy(m,q);
  return [x+(a.w*m.pitch>>1),y+(a.h*m.pitch>>1)];
}
const full=(w,h,stride)=>range(h).flatMap(j=>range(w).map(i=>i+j*stride));
const gcd=(a,b)=>b?gcd(b,a%b):a;
const mod=(a,b)=>(a%b+b)%b;
const inside=(a,b)=>a.x>=b.x&&a.y>=b.y&&a.x+a.w<=b.x+b.w&&a.y+a.h<=b.y+b.h;
const inks=r=>[...new Set(r.flat())];
function fill(m,g,o,p){
  const [x,y]=xy(m,p),n=o.w*m.pitch;
  const {base,charge}=m;
  const r=g.slice(y,y+n).map(a=>a.slice(x,x+n));
  if(r.length!==n||r.some(a=>a.length!==n||a.some(v=>v!==charge&&v!==base)))return;
  if(r.every(a=>a.every(v=>v===base)))return {tick:0,d:0};
  for(const d of dirs){
    const [i,j]=d<3?[0,d===2?0:n-1]:[d===4?0:n-1,0];
    const tick=r.flat().filter(v=>v===charge).length/n;
    if(Number.isInteger(tick)&&tick<n&&r.every((a,b)=>a.every((v,c)=>
      (v===charge)===((d<3?Math.abs(b-j):Math.abs(c-i))<tick))))return {tick,d};
  }
}
export function readClocks(m,g,s){
  return m.pumps.map(i=>fill(m,g,m.parts[i],s.p[i]));
}
function parse({local:g,basis,axes,point},prior){
  const rim=g.at(-1)[0];
  if(!g.at(-1).every(c=>c===rim)||prior.rim!=null&&rim!==prior.rim)return;
  const area=g.slice(0,-1),cs=components(area);
  const holes=cs.filter(t=>t.ink===rim);
  if(!holes.length||holes.some(t=>t.w<5||t.h<5||t.rectangular))return;
  const pitch=holes.flatMap(t=>[t.w-2,t.h-2]).reduce(gcd);
  if(pitch<3||pitch>Math.min(area.length,g[0].length)/3)return;
  const ox=(holes[0].x+1)%pitch,oy=(holes[0].y+1)%pitch;
  const w=Math.floor((g[0].length-ox)/pitch)+2,h=Math.floor((area.length-oy)/pitch)+2;
  const cell=(x,y)=>(x-ox)/pitch+1+((y-oy)/pitch+1)*w;
  const aligned=(x,y)=>(x-ox)%pitch===0&&(y-oy)%pitch===0;
  const m={pitch,ox,oy,w,h,rim,basis,axes,point,delta:[0,-w,w,-1,1],
    tiles:new Uint8Array(w*h),parts:[],goals:[],pumps:[],drivers:[],loads:[]};
  const floor=g[holes[0].cy][holes[0].cx];
  if(floor===rim||prior.floor!=null&&floor!==prior.floor)return;
  for(const t of holes){
    if(!aligned(t.x+1,t.y+1))return;
    const p=cell(t.x+1,t.y+1),mask=[];
    for(const i of full((t.w-2)/pitch,(t.h-2)/pitch,w)){
      const [x,y]=xy(m,p+i);
      if(g[y+(pitch>>1)][x+(pitch>>1)]===floor&&
         g.slice(y,y+pitch).every(r=>!r.slice(x,x+pitch).includes(rim)))mask.push(i);
    }
    if(!mask.length)return;
    m.goals.push({p,mask});
  }
  const add=(kind,t,mask)=>{
    const idx=m.parts.length;
    const item={kind,idx,w:t.w/pitch,h:t.h/pitch,ink:t.ink,start:cell(t.x,t.y),mask,
      goals:m.goals.filter(g=>g.mask.join()===mask.join()).map(g=>g.p)};
    m.parts.push(item);
    m[kind].push(idx);
    return item;
  };
  const fit=t=>t.w%pitch===0&&t.h%pitch===0&&aligned(t.x,t.y);
  const badges=[];
  for(const t of cs)if(fit(t)&&t.area===t.w*t.h*(pitch*pitch-1)/(pitch*pitch)&&
      t.ink!==rim&&t.ink!==floor&&g[t.cy][t.cx]!==t.ink){
    const centre=cs.find(u=>inside(u,t)&&u.cx===t.cx&&u.cy===t.cy&&
      u.rectangular&&u.w*pitch===t.w&&u.h*pitch===t.h);
    if(!centre)continue;
    if(prior.ring!=null&&t.ink!==prior.ring)continue;
    const a=add('drivers',t,full(t.w/pitch,t.h/pitch,w));
    if(!a.goals.length)return;
    badges.push(centre.ink);
  }
  if(!badges.length||new Set(badges).size>2||new Set(m.parts.map(a=>a.ink)).size!==1)return;
  m.ring=m.parts[0].ink;
  const colours=inks(area);
  const edge=area.map(r=>r.at(-1)).concat(area[0],area.map(r=>r[0]),area.at(-1));
  const structural=colours.filter(c=>![floor,rim,m.ring,...badges].includes(c));
  const wall=prior.wall??structural.sort((a,b)=>edge.filter(x=>x===b).length-edge.filter(x=>x===a).length)[0];
  if(wall==null)return;
  const used=new Set([wall,floor,rim,m.ring,...badges]);
  for(const t of cs)if(!used.has(t.ink)&&fit(t)&&!t.rectangular){
    const mask=full(t.w/pitch,t.h/pitch,w).filter(i=>{
      const [x,y]=xy(m,cell(t.x,t.y)+i);
      return g[y][x]===t.ink;
    });
    if(mask.length*pitch*pitch===t.area&&m.goals.some(k=>k.mask.join()===mask.join()))
      add('loads',t,mask);
  }
  for(const a of m.parts)used.add(a.ink);
  if(m.parts.length!==holes.length||m.parts.some(a=>
    m.parts.filter(b=>a.mask.join()===b.mask.join()).length!==a.goals.length))return;
  // A material separating walkable areas may continue a forced movement.
  // Preserve this assignment when the separator ceases to touch a margin.
  const belt=prior.belt??structural.filter(c=>!used.has(c))
    .sort((a,b)=>area.flat().filter(x=>x===b).length-area.flat().filter(x=>x===a).length)[0];
  if(belt!=null)used.add(belt);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const p=x+y*w,[i,j]=xy(m,p);
    const patch=area.slice(j,j+pitch).flatMap(a=>a.slice(i,i+pitch));
    m.tiles[p]=patch.includes(wall)?0:patch.includes(belt)?2:1;
  }
  const rest=colours.filter(c=>!used.has(c));
  if(rest.length>2)return;
  let base=prior.base,charge=prior.charge;
  if(rest.length){
    const boxes=components(area.map(r=>r.map(c=>rest.includes(c)?1:0))).filter(t=>t.ink===1);
    if(!boxes.length||boxes.some(t=>!t.rectangular||t.w!==t.h||!fit(t)))return;
    if(base==null){
      base=rest.sort((a,b)=>area.flat().filter(x=>x===b).length-area.flat().filter(x=>x===a).length)[0];
      charge=rest[1];
    }
    for(const t of boxes)add('pumps',{...t,ink:base},full(t.w/pitch,t.h/pitch,w));
  }
  const lit=prior.lit??(badges.length===1?badges[0]:badges.find(v=>badges.filter(k=>v===k).length===1));
  const dim=prior.dim??badges.find(v=>v!==lit);
  if(lit==null||badges.filter(c=>c===lit).length!==1||badges.some(c=>c!==lit&&c!==dim))return;
  Object.assign(m,{floor,wall,belt,charge,base,lit,dim,reach:prior.reach,stroke:prior.stroke});
  const s={p:m.parts.map(t=>t.start),focus:badges.indexOf(lit),time:0};
  m.s=s;
  const clocks=readClocks(m,g,s);
  if(clocks.some(c=>!c))return;
  m.cycle=1;
  for(const [j,i] of m.pumps.entries()){
    const period=m.parts[i].w*pitch;
    Object.assign(m.parts[i],clocks[j],{period});
    m.cycle=period*m.cycle/gcd(period,m.cycle);
  }
  if(m.parts.some(a=>a.mask.some(v=>m.tiles[a.start+v]!==1)))return;
  m.initial=badges.length===2&&prior.lit==null;
  return m;
}

export function assembly(rows,prior={}){
  for(const view of orientations(rows,prior.basis)){
    const m=parse(view,prior);
    if(m)return m;
  }
}
export function retain(m){
  const {basis,ring,rim,floor,wall,belt,charge,base,lit,dim,reach,stroke}=m;
  return {basis,ring,rim,floor,wall,belt,charge,base,lit,dim,reach,stroke};
}
