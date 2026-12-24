// Controls are framed components, not obstacles. A shared command
// channel is independent of the attachment graph and of current contact.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
const mode=a=>{
  const freq=new Map();
  for(const v of a)freq.set(v,(freq.get(v)??0)+1);
  return [...freq].sort((a,b)=>b[1]-a[1])[0]?.[0];
};
const adjacent=[[1,0],[0,1],[-1,0],[0,-1]];
const corner=[[1,1],[1,-1],[-1,1],[-1,-1]];
const id=(x,y)=>y*1000+x;
const norm=({area,bbox:[x,y,u,v],color,rectangular})=>({x,y,u,v,w:u-x+1,h:v-y+1,area,color,rectangular});
const inside=(x,y,t)=>x>=t.x&&y>=t.y&&x<=t.u&&y<=t.v;
function readControls(parts,g,bg){
  const frames=parts.filter(t=>t.w>=5&&t.h>=5&&t.area===2*(t.w+t.h-2)&&t.w%2&&t.h%2);
  const pairs=frames.filter(t=>Math.abs(t.w-t.h)===6);
  if(!pairs.length)return;
  const frame=mode(pairs.map(t=>t.color));
  const operations=[],channels=new Set(),boxes=[];
  let cap;
  for(const box of frames.filter(t=>t.color===frame)){
    const {w,h}=box,x=box.x+(w>>1),y=box.y+(h>>1);
    const square=w===h;
    if(square){
      const ink=g[y][x];
      if(ink===bg||!adjacent.every(([a,b])=>g[y+b][x+a]===ink)||corner.some(([a,b])=>g[y+b][x+a]===ink))continue;
      operations.push({ink,x,y,sign:0});
      channels.add(ink);
    }else{
      const vector=w>h?[1,0]:[0,1];
      const gap=Math.abs(w-h)/2;
      const [dx,dy]=vector;
      const ink=g[y+dy*(gap+1)][x+dx*(gap+1)];
      if(ink===bg||ink===frame||ink!==g[y-dy*(gap+1)][x-dx*(gap+1)])continue;
      cap??=g[y][x];
      if(g[y][x]!==cap)continue;
      for(const sign of [-1,1])operations.push({ink,x:x+sign*gap*dx,y:y+sign*gap*dy,sign,axis:w>h?'x':'y'});
      channels.add(ink);
    }
    boxes.push(box);
  }
  if(cap==null||cap===bg||channels.has(cap)||!channels.size)return;
  return {frame,boxes,channels,cap,operations};
}
function references(g,bg,control){
  const candidates=new Map();
  for(let y=1;y<g.length-1;y++)for(let x=1;x<g[y].length-1;x++){
    const c=g[y+1][x];
    if(c===bg||control.channels.has(c)||[control.frame,control.cap].includes(c))continue;
    if(g[y][x]!==bg&&g[y][x]!==c)continue;
    if(!adjacent.every(([a,b])=>g[y+b][x+a]===c)||corner.some(([a,b])=>g[y+b][x+a]===c))continue;
    if(control.boxes.some(t=>inside(x,y,t)))continue;
    if(!candidates.has(c))candidates.set(c,[]);
    candidates.get(c).push([x,y]);
  }
  for(const [mark,targets] of candidates)if(g.flat().filter(v=>v===mark).length===targets.length*5)
    return {mark,targets};
}
function extract(g,parts,control,refs,bg){
  const {cap,channels,boxes}=control,{mark,targets}=refs;
  const scenery=parts.filter(t=>!boxes.some(b=>inside(t.x,t.y,b))&&t.color!==bg&&t.color!==mark);
  const caps=scenery.filter(t=>t.color===cap&&t.rectangular&&Math.min(t.w,t.h)===1&&Math.max(t.w,t.h)<g.length/2);
  const n=mode(caps.map(t=>Math.max(t.w,t.h))),r=n>>1;
  if(!n||n<3||n%2===0)return;
  const rods=[],covered=new Set();
  for(const t of caps){
    if(Math.max(t.w,t.h)!==n)continue;
    const x=t.x+(t.w>>1),y=t.y+(t.h>>1);
    for(const [dx,dy] of adjacent){
      if(dx&&t.h!==n||dy&&t.w!==n)continue;
      const sx=x+dx*r,sy=y+dy*r;
      const ink=g[sy-dx*r]?.[sx+dy*r];
      if(!channels.has(ink)||g[sy+dx*r]?.[sx-dy*r]!==ink)continue;
      if(scenery.some(q=>q.color===ink&&q.w===n&&q.h===n&&q.rectangular&&inside(sx,sy,q)))continue;
      let len=0;
      for(;len<g.length;len++){
        const cx=sx+len*dx*n,cy=sy+len*dy*n;
        const good=[-1,1].every(k=>g[cy+k*dx*r]?.[cx-k*dy*r]===ink||
          g[cy+k*dx*r]?.[cx-k*dy*r]===mark);
        if(!good||![ink,mark].includes(g[cy]?.[cx]))break;
      }
      if(!len)continue;
      for(let k=0;k<len;k++)covered.add(id(sx+k*dx*n,sy+k*dy*n));
      const marked=g[sy+(len-1)*dy*n][sx+(len-1)*dx*n]===mark;
      rods.push({ink,x:sx,y:sy,dx,dy,len,marked,parent:-1});
      break;
    }
  }
  // The capless hub of a radial joint may have a rotation command
  // without a length command. Keep unrelated receivers independent.
  for(const t of scenery.filter(t=>t.w===n&&t.h===n&&t.rectangular&&channels.has(t.color))){
    const x=t.x+r,y=t.y+r;
    if(covered.has(id(x,y))||!control.operations.some(o=>o.ink===t.color&&!o.sign))continue;
    rods.push({ink:t.color,x,y,dx:0,dy:0,len:1,hub:true,parent:-1});
  }
  if(!rods.length||rods.filter(t=>t.marked).length!==targets.length)return;
  const root=(x,y)=>rods.find(o=>o.x===x&&o.y===y);
  const solid=scenery.filter(t=>!channels.has(t.color)&&t.color!==cap&&t.color!==control.frame);
  const linked=new Set();
  for(const [i,a] of rods.entries()){
    if(a.passive)continue;
    if(a.hub){
      for(const b of rods)if(a.x+n*b.dx===b.x&&a.y+n*b.dy===b.y&&a!==b)b.parent=i;
      continue;
    }
    const x=a.x+a.dx*n*a.len,y=a.y+a.dy*n*a.len;
    const other=root(x,y);
    if(other){other.parent=i;continue}
    const passive=solid.find(t=>t.rectangular&&inside(x,y,t)&&Math.min(t.w,t.h)===n&&
      Math.max(t.w,t.h)>n&&Math.max(t.w,t.h)%n===0);
    if(passive&&!linked.has(passive)){
      const len=Math.max(passive.w,passive.h)/n;
      const dx=passive.w>n?(passive.x+r===x?1:-1):0,dy=passive.h>n?(passive.y+r===y?1:-1):0;
      rods.push({x,y,dx,dy,len,parent:i,ink:passive.color,passive:true});
      linked.add(passive);
    }
  }
  // Nonrectangular walls are represented by an exact raster dilated by
  // the half-width of the moving channels, not their bounding boxes.
  const walls=new Set(solid.filter(t=>!linked.has(t)).map(t=>t.color));
  const blocked=new Set();
  for(let y=0;y<g.length;y++)for(let x=0;x<g[y].length;x++)if(walls.has(g[y][x])&&!boxes.some(t=>inside(x,y,t)))
    for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)blocked.add(id(x+dx,y+dy));
  return {n,r,rods,blocked,walls};
}
export function linkages(rows){
  const bg=mode(rows.flat());
  for(const {basis,point,local:g} of orientations(rows)){
    if(!g.at(-1).every(v=>v===g.at(-1)[0])||g.at(-1)[0]===bg)continue;
    const parts=geometricComponents(g).map(norm);
    const control=readControls(parts,g,bg);
    if(!control)continue;
    const refs=references(g,bg,control);
    if(!refs)continue;
    const model=extract(g,parts,control,refs,bg);
    if(!model)continue;
    return {...control,...refs,...model,point,basis,bg,width:g[0].length,height:g.length};
  }
}
