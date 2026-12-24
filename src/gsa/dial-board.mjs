import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
const mode=a=>{
  const counts=new Map();
  for(const x of a)counts.set(x,1+(counts.get(x)??0));
  return [...counts].sort((a,b)=>b[1]-a[1])[0]?.[0];
};
function readShapes(rows){
  const full=[],squares=[];
  for(const {bbox:[x,y,x2,y2],area,color,rectangular,mask} of geometricComponents(rows)){
    const w=x2+1-x,h=y2+1-y;
    if(rectangular&&w===h&&w>1)squares.push({x,y,n:w,color});
    if(w>2&&h>2&&area===2*(w+h)-4&&mask.every(([a,b])=>!a||!b||a===w-1||b===h-1))
      full.push({x,y,w,h,color});
  }
  return {full,squares};
}
const inBox=(t,b)=>t.x>b.x&&t.y>b.y&&t.x<b.x+b.w-1&&t.y<b.y+b.h-1;
const ordered=t=>[...new Set(t)].sort((a,b)=>a-b);
export const bodyPoint=(m,[x,y])=>[x*m.unit+m.ox,y*m.unit+m.oy];
const values=(r,x,y,n)=>r.slice(y,y+n).flatMap(row=>row.slice(x,x+n));
const at=(r,[x,y])=>r[y][x];
function arrangement(r,parts,b,legend){
  const tiles=parts.squares.filter(t=>inBox(t,b));
  const unit=mode(tiles.map(t=>t.n));
  if(!unit||(b.w-2)%unit||(b.h-2)%unit)return;
  const size=[(b.w-2)/unit,(b.h-2)/unit];
  const colors=[0,1].map(k=>mode(tiles.filter(t=>t.n===unit&&
    ((t.x-b.x-1+t.y-b.y-1)/unit)%2===k).map(t=>t.color)));
  if(colors.some(t=>t==null)||colors[0]===colors[1])return;
  const pattern=[];
  for(let y=0;y<legend.h-2;y++)for(let x=0;x<legend.w-2;x++){
    const ink=r[legend.y+1+y][legend.x+1+x];
    if(!colors.includes(ink))pattern.push({x,y,ink});
  }
  if(!pattern.length)return;
  const inks=new Set(pattern.map(t=>t.ink));
  const half=Math.floor(unit/2);
  const ox=b.x+1+half,oy=b.y+1+half;
  const bodies=[],marks=[];
  for(let j=0;j<size[1];j++)for(let i=0;i<size[0];i++){
    const ink=r[oy+unit*j][ox+unit*i];
    if(inks.has(ink))bodies.push({ink,p:[i,j],id:bodies.length});
    else if(!colors.includes(ink))marks.push([i,j]);
  }
  if(bodies.length!==pattern.length||[...inks].some(v=>
      bodies.filter(t=>t.ink===v).length!==pattern.filter(t=>t.ink===v).length))return;
  const buttons=parts.squares.filter(t=>t.y>=b.y+b.h&&t.x<legend.x&&colors.includes(t.color));
  const keySize=mode(buttons.map(t=>t.n));
  const keys=buttons.filter(t=>t.n===keySize),xs=ordered(keys.map(t=>t.x)),ys=ordered(keys.map(t=>t.y));
  const pitch=ys[1]-ys[0],radix=ys.length;
  if(radix<3||radix%2===0||xs.length%radix||xs.length<radix||keys.length!==xs.length*radix)return;
  const dials=[];
  for(let i=0;i<xs.length;i+=radix){
    const controls=[];
    for(let u=0;u<radix;u++)for(let v=0;v<radix;v++){
      if(ys[v]-ys[0]!==pitch*v||xs[i+u]-xs[i]!==pitch*u)return;
      const x=xs[i+u],y=ys[v];
      if(!keys.some(t=>t.x===x&&t.y===y))return;
      const k=Math.floor(keySize/2);
      controls.push({u,v,x:x+k,y:y+k});
    }
    dials.push(controls);
  }
  return {b,unit,ox,oy,size,colors,pattern,inks,bodies,marks,dials,keySize,radix,
    bounds:[legend.w-2,legend.h-2],original:r};
}

export function dialBoard(rows){
  if(readShapes(rows).full.length<2)return;
  for(const {basis,point,local:r} of orientations(rows)){
    const parts=readShapes(r);
    for(const b of parts.full)for(const legend of parts.full){
      if(b.color!==legend.color||legend.y<b.y+b.h||legend.w>=b.w||legend.h>=b.h)continue;
      const result=arrangement(r,parts,b,legend);
      if(result)return {...result,basis,point};
    }
  }
}
export function panel(m,rows){
  const r=orientations(rows,m.basis).next().value.local;
  const k=Math.floor(m.keySize/2);
  const settings=m.dials.map(controls=>controls.find(t=>{
    const pixels=values(r,t.x-k,t.y-k,m.keySize);
    const ink=mode(pixels);
    return m.inks.has(ink)&&at(r,[t.x,t.y])!==ink&&pixels.filter(v=>v===ink).length>=pixels.length-1;
  }));
  const first=settings.find(Boolean);
  if(!first)return;
  const pen=r[first.y][first.x],ink=r[first.y-k][first.x-k];
  const active=[],hint=[];
  for(let j=0;j<m.size[1];j++)for(let i=0;i<m.size[0];i++){
    const [x,y]=bodyPoint(m,[i,j]);
    const color=r[y][x];
    if(color===pen)active.push([i,j]);
    if(m.marks.some(([u,v])=>u===i&&v===j)&&color!==m.original[y][x]&&
       !m.colors.includes(color)&&!m.inks.has(color)&&color!==pen)hint.push([i,j]);
  }
  if(active.length!==1)return;
  return {active:active[0],ink,settings:settings.map(t=>t?[t.u,t.v]:null),hint:hint.length===1?hint[0]:undefined};
}
