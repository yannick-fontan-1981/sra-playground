import {components,point,square} from './terrain-panel.mjs';
import {directions,range} from './law-program.mjs';

const inBox=(t,x,y)=>t.x<=x&&x<t.x+t.w&&t.y<=y&&y<t.y+t.h;
function boxMask(m,t,test){
  const points=[];
  for(let y=t.y;y<t.y+t.h;y++)for(let x=t.x;x<t.x+t.w;x++)if(test(x,y))points.push([x,y]);
  return points;
}
function detectCargo(m,frame,ring){
  const g=m.initial;
  if(ring){
    const {cx,cy}=ring,ink=g[cy][cx];
    let x=cx,y=cy;
    while(x>0&&[frame.ink,ink].includes(g[cy][x-1]))x--;
    while(y>0&&g[y-1][x]===ink)y--;
    const span=2*(cx-x),breadth=2*(cy-y);
    if(span<=breadth||!breadth)return;
    return {cx,cy,ink,span,breadth,vertical:false,hinged:true};
  }
  // A narrow protrusion faces the claw. Infer the usable rectangle
  // from uninterrupted cross-sections, excluding the hook.
  const candidates=m.cs.filter(t=>t.x<m.split&&t.ink!==m.floor&&t.ink!==m.seam&&t.ink!==m.field&&
    t.ink!==frame.ink&&t.h>t.w&&!t.rectangular&&t.area>t.w*t.h/2);
  for(const a of candidates){
    const original=boxMask(m,a,(x,y)=>g[y][x]===a.ink);
    const cols=range(a.w).map(i=>i+a.x).filter(x=>original.filter(p=>p[0]===x).length===a.h);
    if(cols.length<2||cols.length===a.w)continue;
    return {cx:cols[0]+cols.length/2,cy:a.cy,ink:a.ink,span:a.h,breadth:cols.length,vertical:true,hinged:false};
  }
}
function keys(m,v){
  const t=m.cs.filter(x=>x.x>m.split&&x.ink!==m.panel&&x.w===4&&x.h===4&&x.area>=15);
  if(t.length!==4)return;
  const pad=Array(5);
  const same=t.every(p=>p.y===t[0].y);
  if(same){
    // A flattened pad alternates the two axis colors. This ordering
    // remains a hypothesis until its endpoints are observed.
    t.sort((a,b)=>a.x-b.x);
    if(t[0].ink!==t[2].ink||t[1].ink!==t[3].ink)return;
    for(const [i,d]of [3,1,4,2].entries())pad[d]={...t[i]};
  }else{
    const u=t.reduce((a,b)=>a+b.cx,0)/4,z=t.reduce((a,b)=>a+b.cy,0)/4;
    for(const a of t){
      const d=directions.findIndex(([x,y])=>x===Math.sign(a.cx-u)&&y===Math.sign(a.cy-z));
      if(d<1)return;
      const tint=m.initial[a.y+3][a.x+3];
      const stations=[];
      for(const q of v.codes.keys()){
        const p=q+directions[d][0]+directions[d][1]*m.w;
        if(p<0||p>=m.w*m.h)continue;
        const patch=square(m,m.initial,p);
        if(patch.includes(m.seam)&&patch.includes(tint))stations.push(p);
      }
      if(!stations.length)return;
      pad[d]={...a,tint,stations};
      for(const p of stations)v.walk.add(p);
    }
  }
  for(let d=1;d<=4;d++){
    const p=pad[d];
    if(!p)return;
    p.key=m.point([p.cx,p.cy]);
  }
  return pad;
}
export function rail(m,v){
  const frame=m.cs.find(t=>t.w===t.h&&t.w>=6&&!t.rectangular&&t.area>=4*t.w-4&&t.area<=4*t.w&&
    t.x<m.split&&![m.seam,m.field,m.panel,m.floor].includes(t.ink));
  if(!frame)return;
  const ring=m.cs.find(t=>t.ink===frame.ink&&t.w*2===frame.w&&t.h===t.w&&t.area===4*t.w-4);
  const cargo=detectCargo(m,frame,ring);
  const pad=keys(m,v);
  if(!cargo||!pad)return;
  const step=frame.w/2;
  const offset=ring?0:Math.sign(cargo.cx-frame.cx);
  const x0=frame.cx-offset,y0=frame.cy,g=m.initial;
  const nodes=[{x:x0,y:y0,next:[]}];
  const allowed=(x,y)=>{
    const half=step/2;
    for(let j=y-half;j<y+half;j++)for(let i=x-half;i<x+half;i++){
      if(!g[j])return false;
      if(g[j][i]===m.seam||inBox(frame,i,j))continue;
      if(ring&&y===cargo.cy&&x>=cargo.cx&&x<=x0&&[cargo.ink,frame.ink].includes(g[j][i]))continue;
      return false;
    }
    return true;
  };
  for(const t of nodes)for(let d=1;d<=4;d++){
    const [u,z]=directions[d],x=t.x+u*step,y=t.y+z*step;
    if(!allowed(x,y))continue;
    let j=nodes.findIndex(a=>a.x===x&&a.y===y);
    if(j<0)j=nodes.push({x,y,next:[]})-1;
    t.next[d]=j;
  }
  const dist=t=>Math.abs(t.x-cargo.cx)+Math.abs(t.y-cargo.cy);
  const berth=nodes.reduce((i,t,j)=>dist(t)<dist(nodes[i])?j:i,0);
  return {pad,frame,cargo,nodes,berth,step,offset,dx:cargo.cx-nodes[berth].x,dy:cargo.cy-nodes[berth].y};
}
export function motor(m,g){
  const a=m.rail;
  if(!a)return;
  if(a.cargo.hinged){
    // A frame meeting the hub can merge into its component. Match
    // the perimeter at each reachable site before taking a centroid.
    for(const [arm,t]of a.nodes.entries())for(const side of [a.frame.w,a.frame.w-2]){
      const x=t.x-side/2,y=t.y-side/2;
      if(range(side).every(i=>[g[y]?.[x+i],g[y+side-1]?.[x+i],g[y+i]?.[x],g[y+i]?.[x+side-1]]
          .every(c=>c===a.frame.ink)))return {arm,held:side<a.frame.w};
    }
  }
  const f=components(g).find(t=>t.ink===a.frame.ink&&t.area>=a.frame.area-2&&t.x<m.split);
  if(!f)return;
  return {arm:a.nodes.findIndex(t=>t.x+a.offset===f.cx&&t.y===f.cy),held:f.h<a.frame.h};
}
export function platform(m,node,turned){
  const a=m.rail,t=a.nodes[node],c=a.cargo;
  const vertical=c.hinged&&turned?!c.vertical:c.vertical;
  const w=(vertical?c.breadth:c.span)/2,h=(vertical?c.span:c.breadth)/2;
  const x=(t.x+a.dx-w)/2,y=(t.y+a.dy-h)/2;
  const out=new Set();
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=x+i,v=y+j;
    if(u>=0&&u<m.w&&v>=0&&v<m.h)out.add(u+m.w*v);
  }
  return out;
}
export function readPlatform(m,g){
  const a=m.rail;
  if(!a)return;
  const variants=[];
  for(let node=0;node<a.nodes.length;node++)for(const turned of a.cargo.hinged?[false,true]:[false]){
    const cells=platform(m,node,turned);
    if(cells.size*4!==a.cargo.breadth*a.cargo.span)continue;
    let ink=0,wrong=0;
    for(const p of cells)for(const k of square(m,g,p)){
      if(k===a.cargo.ink)ink++;
      else if(k!==a.frame.ink&&k!==m.actor)wrong++;
    }
    if(!wrong&&ink>=cells.size)variants.push({node,turned,ink});
  }
  if(variants.length===1)return variants[0];
}
export function stripCarrier(m,g,v){
  const a=m.rail;
  if(!a)return;
  const {cargo:c,frame:f}=a;
  const yMax=Math.max(...a.nodes.map(t=>t.y))+c.span/2;
  for(const p of v.walk){
    const [x,y]=point(m,p);
    if(2*y>=yMax)continue;
    const cells=square(m,g,p);
    if(cells.includes(c.ink)||cells.includes(f.ink)&&!cells.includes(m.floor)){
      if(!v.codes.has(p)&&!v.hints.includes(p))v.walk.delete(p);
    }
  }
  for(const k of a.pad.slice(1))for(const p of k.stations??[])v.walk.add(p);
}
