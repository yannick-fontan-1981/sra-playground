// Three layers of a view. A channel selector in the toolbar, an
// oriented surface on scenery, and a mobile with a matching index.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';

const mode=a=>{
  const f=new Map();
  for(const t of a)f.set(t,(f.get(t)??0)+1);
  return [...f].sort((a,b)=>b[1]-a[1])[0]?.[0];
};
export const viewOf=(m,rows)=>orientations(rows,m.basis).next().value.local;
const range=(lo,hi)=>Array.from({length:hi-lo},(_,i)=>lo+i);
function runs(a,p){
  const intervals=[];
  for(let i=0;i<a.length;){
    if(!p(a[i],i)){i++;continue}
    const start=i;
    while(i<a.length&&p(a[i],i))i++;
    intervals.push([start,i]);
  }
  return intervals;
}
const between=(x,lo,hi)=>x>=lo&&x<hi;
export function bodies(m,g){
  const {skin,buttons,dot,edge,hi,lo,w}=m;
  const loads=[];
  let player;
  for(let y=lo+2;y<hi-1;y++)for(let x=1;x<w-1;x++){
    if(g[y][x-1]!==skin||g[y][x+1]!==skin)continue;
    if(g[y][x]===dot&&g[y-1][x]===skin&&g[y+1][x]===skin&&
      [x-1,x+1].every(t=>g[y+1][t]===skin&&g[y-1][t]===skin)){
      loads.push([x,y]);continue;
    }
    if(g[y-1][x]!==skin||g[y-2][x]!==edge)continue;
    for(const face of [-1,1]){
      const slot=buttons.findIndex(t=>t.ink===g[y-1][x+face]);
      if(slot>=0)player={x,y,face,slot,holding:g[y][x]===dot};
    }
  }
  return {player,loads};
}
function controls(g,chips,icon){
  const w=g[0].length;
  const buttons=chips.sort((a,b)=>a.x-b.x);
  const ui=g[0][0];
  const lo=g.findIndex((r,i)=>i>icon.y&&r.every(v=>v===r[0])&&r[0]!==ui);
  if(lo<0||lo>=g.length/4||!g[lo+1]?.every(t=>t===g[lo+1][0]))return;
  const hi=g.findIndex((r,i)=>i>lo&&r.every(t=>t===ui));
  if(hi<=g.length/2)return;
  const floor=mode(g.slice(lo+2,hi).flat()),wall=mode(g.slice(lo+2,hi).map(r=>r[0])),stone=g[lo+1][0];
  const skin=icon.ink,dot=g[icon.y][icon.x];
  const rims=buttons.map(t=>g[t.y][t.x-t.r-1]);
  const edge=rims.find(t=>t!==ui);
  if(edge==null||new Set([floor,wall,stone,ui,skin,dot,edge,...buttons.map(t=>t.ink)]).size!==9)return;
  const m={buttons,icon,w,lo:lo+2,hi,floor,wall,stone,skin,dot,edge,ui};
  const {player,loads}=bodies(m,g);
  if(!player||loads.length>5)return;
  return {...m,player,loads};
}
function surfaces(m,g){
  const {lo,hi,w,edge,wall,stone}=m;
  const list=[],mat=(x,y)=>[wall,stone,edge].includes(g[y]?.[x]);
  for(const row of [true,false]){
    for(let k=row?lo:1;k<(row?hi:w-1);k++){
      const line=row?g[k]:g.map(t=>t[k]);
      for(const [a,b] of runs(line,t=>t===edge)){
        if(b-a<5||!row&&(a<lo||b>hi))continue;
        const mid=(a+b)/2;
        const side=d=>range(a,b).filter(i=>row?mat(i,k+d):mat(k+d,i)).length;
        const n=side(-1)>side(1)?1:-1;
        if(side(n)===b-a)continue;
        const x=row?mid:k+(n===1?1:0),y=row?k+(n===1?1:0):mid;
        const dx=row?0:n,dy=row?n:0;
        const where=row?[Math.floor(mid),k]:[k,Math.floor(mid)];
        list.push({x,y,dx,dy,span:b-a,where,row,k,a,b});
      }
    }
  }
  return list;
}
function devices(m,g,parts){
  const {lo,hi,w,edge,wall,stone,floor,ui,skin,dot,buttons}=m;
  const basic=new Set([edge,wall,stone,floor,ui,skin,dot,...buttons.map(t=>t.ink)]);
  const goals=parts.filter(t=>t.y>=lo&&t.v<hi&&!basic.has(t.ink)&&t.height>=6&&t.width>=3&&
    t.height>t.width&&t.area<t.height*t.width&&g[t.y][t.x]===t.ink);
  if(goals.length!==1)return;
  const t=goals[0],signal=t.ink;
  const marks=[],plates=[],doors=[];
  for(let y=lo;y<hi-1;y++){
    // The target and maintained pressure can share an ink.
    const isTarget=x=>between(x,t.x,t.u+1)&&between(y,t.y,t.v+1);
    for(const [x,b] of runs(g[y],(c,j)=>!isTarget(j)&&(!basic.has(c)||c===edge)&&g[y+1][j]===stone)){
      if(b-x>=4&&!basic.has(g[y][x])&&!basic.has(g[y][b-1]))plates.push({x,b,y:y+1,ink:g[y][x]});
    }
    for(let x=0;x<w;x++)if(!isTarget(x)&&g[y][x]===signal&&!plates.some(p=>p.y===y+1&&between(x,p.x,p.b)))
      marks.push([x,y]);
  }
  const off=plates.find(t=>t.ink!==signal)?.ink;
  if(off!=null){
    const ys=range(0,w).map(x=>range(lo,hi).filter(y=>g[y][x]===off&&
      !plates.some(p=>y===p.y-1&&between(x,p.x,p.b))));
    for(const [x,b] of runs(ys,a=>a.length>1)){
      const all=ys.slice(x,b).flat();
      const y=Math.min(...all),bottom=Math.max(...all)+1;
      if(bottom-y>4)doors.push({x,b,y,bottom,open:false});
    }
  }
  for(const [x,y] of marks){
    const end=marks.find(([i,j])=>j>y+4&&i>x&&i-x<=4);
    if(end)doors.push({x,y,b:end[0]+1,bottom:end[1]+1,open:true});
  }
  doors.sort((a,b)=>a.x-b.x);
  plates.sort((a,b)=>a.x-b.x);
  for(const [i,o] of doors.entries())o.requires=plates.length===doors.length?[i]:plates.map((_,j)=>j);
  const indicators=[];
  for(let y=hi;y<g.length;y++)for(const [a,b] of runs(g[y],t=>t===signal||t!==ui&&t!==wall&&t!==stone)){
    if(b-a===2)indicators.unshift([a,y]);
  }
  const danger=parts.filter(q=>q.y>=lo&&q.v<hi&&!basic.has(q.ink)&&q.ink!==signal&&q.ink!==off&&q.width>q.height*2);
  return {signal,goal:{x:t.x,y:t.y,b:t.u+1,bottom:t.v+1},plates,doors,indicators:indicators.sort((a,b)=>b[0]-a[0]),
    pits:danger.map(q=>({x:q.x,b:q.u+1,y:q.y,bottom:q.v+1}))};
}
function masks(m,g){
  const {w,hi,lo,doors,dot,wall,stone,edge,panels}=m;
  const surface=new Set();
  for(const p of panels)for(let i=p.a;i<p.b;i++)surface.add(p.row?p.k*w+i:i*w+p.k);
  const solid=new Uint8Array(w*hi),screen=new Uint8Array(w*hi);
  for(let y=lo;y<hi;y++)for(let x=0;x<w;x++){
    if(doors.some(t=>between(x,t.x,t.b)&&between(y,t.y,t.bottom)))continue;
    const k=y*w+x,v=g[y][x];
    const panel=v===edge&&surface.has(k);
    if(v!==stone&&v!==wall&&v!==dot&&!panel)continue;
    if(v===dot&&g[y-1]?.[x]===m.skin)continue;
    let mesh=v===dot;
    if(v===stone||panel){
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
        if(g[y+i]?.[x+j]===dot&&g[y+i-1]?.[x+j]!==m.skin)mesh=true;
    }
    solid[k]=1;
    if(!mesh)screen[k]=1;
  }
  return {solid,screen};
}
const shapes=g=>geometricComponents(g).map(({area,bbox:[x,y,u,v],color:ink})=>
  ({area,x,y,u,v,ink,width:u-x+1,height:v-y+1}));
export function chamber(rows){
  const test=shapes(rows);
  if(test.filter(t=>t.area===t.width*t.height-2&&Math.min(t.width,t.height)===3&&Math.max(t.width,t.height)>=6).length<2)return;
  for(const {local:g,basis,axes,point} of orientations(rows)){
    if(!g[0].every(t=>t===g[0][0]))continue;
    const parts=shapes(g);
    const toolbar=parts.filter(t=>t.v<g.length/5);
    const chips=toolbar.filter(t=>t.height===3&&t.width>=6&&t.area===t.height*t.width-2)
      .map(t=>({x:(t.x+t.u)>>1,y:t.y+1,r:(t.width>>1)-1,ink:t.ink}));
    const emblem=toolbar.find(t=>t.height===3&&t.width===3&&t.area===8);
    if(chips.length!==2||!emblem||chips.some(c=>c.x>emblem.x))continue;
    const m=controls(g,chips,{x:emblem.x+1,y:emblem.y+1,ink:emblem.ink});
    if(!m)continue;
    const panels=surfaces(m,g),d=devices(m,g,parts);
    if(!d||panels.length<2)continue;
    Object.assign(m,d,{panels,basis,axes,point});
    Object.assign(m,masks(m,g));
    return m;
  }
}
