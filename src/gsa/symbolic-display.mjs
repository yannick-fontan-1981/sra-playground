// Read a physical carrier and a remote sample at independent scales.
// A filled perimeter, an inset corner and cropped foreground are different
// encodings. Keep the indicator's marked corner in all comparisons.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';

const square=(r,x,y,n)=>r.slice(y,y+n).flatMap(row=>row.slice(x,x+n));
const uniform=a=>a.every(x=>x===a[0]);
const thick=(a,n)=>a.filter(t=>t===n).length;
const floorColor=(a)=>[...new Set(a)].sort((x,y)=>thick(a,y)-thick(a,x))[0];
const same=(a,b)=>a.every((t,i)=>b[i]===t);
export const turn=mask=>[6,3,0,7,4,1,8,5,2].map(i=>mask[i]).join('');
export const rotate=(s,n)=>{for(let i=0;i<(n+4)%4;i++)s=turn(s);return s};
export const difference=(a,b)=>range(4).find(i=>rotate(a,i)===b);

// Verify every pixel of each block. A coincidental corner of a large shape
// or a clipped rectangle is insufficient to identify a scaled symbol.
function largeGlyph(r,anchor){
  const w=r[0].length,h=r.length,choices=[];
  for(let scale=2;scale<=Math.min(w,h)/9;scale++){
    const n=3*scale;
    for(let y=h-2*n;y<h-n;y++)for(let x=1;x<=n;x++){
      const bg=r[y-1][x-1];
      if(r[y][x-1]!==bg||r[y+n][x]!==bg||r[y][x+n]!==bg)continue;
      if(r[y][x]===bg&&r[y+scale][x]===bg&&r[y+2*scale][x]===bg)continue;
      if(!r[y-1].slice(x,x+n).every(t=>t===bg)||!r[y+n].slice(x,x+n).every(t=>t===bg))continue;
      let ok=true;
      for(let j=y;j<y+n&&ok;j++)ok=r[j][x-1]===bg&&r[j][x+n]===bg;
      if(!ok)continue;
      const values=[];
      for(let j=0;j<3&&ok;j++)for(let i=0;i<3&&ok;i++){
        const v=square(r,x+i*scale,y+j*scale,scale);
        ok=uniform(v);
        values.push(v[0]);
      }
      if(!ok)continue;
      const inks=new Set(values.filter(t=>t!==bg));
      if(!inks.size||inks.size>2||inks.size===2&&thick(values,anchor)!==1)continue;
      if([[2,5,8],[0,1,2],[6,7,8]].some(indices=>indices.every(i=>values[i]===bg)))continue;
      choices.push({x,y,scale,bg,anchor:inks.size===2?anchor:null,
        score:scale*10-x-(h-y-n)});
    }
  }
  return choices.sort((a,b)=>b.score-a.score)[0];
}
function decode(v,bg,anchor){
  const paint=v.find(x=>x!==bg&&x!==anchor);
  if(paint==null||v.some(x=>x!==bg&&x!==paint&&x!==anchor))return;
  return {mask:v.map(x=>x===bg?0:x===anchor?2:1).join(''),paint};
}
function sample(r,{x,y,bg,scale,anchor}){
  // The margins may be covered by a veil, so read the surround again.
  const background=r[y-1][x];
  const values=range(9).map(i=>r[y+Math.floor(i/3)*scale][x+(i%3)*scale]);
  return decode(values,background,anchor)??decode(values,bg,anchor);
}
function measureLine(r){
  const w=r[0].length,choices=[];
  for(let y=1;y<r.length-1;y++){
    if(Math.min(y,r.length-1-y)>r.length/8)continue;
    for(let step=1;step<=3;step++)for(let x=1;x<w/2;x++){
      const ink=r[y][x];
      if(r[y][x-1]===ink||r[y-1][x]===ink)continue;
      let i=x;
      for(;i<w-1&&r[y][i]===ink&&(step===1||r[y][i-1]!==ink);i+=step){}
      if(i-x<0.45*w||i-x>w*0.85)continue;
      const dots=range((i-x)/step).map(z=>x+step*z);
      if(dots.some(k=>r[y-1][k]===ink))continue;
      if(step===1&&dots.some(k=>r[y+1][k]!==ink))continue;
      choices.push({y,dots,ink,step,score:i-x});
    }
  }
  return choices.sort((a,b)=>b.score-a.score)[0];
}
function splitBodies(r){
  const out=[];
  const pieces=geometricComponents(r).filter(p=>p.rectangular&&p.area>=3);
  for(const a of pieces)for(const b of pieces){
    const [x,y,x2,y2]=a.bbox, [l,t,e,u]=b.bbox,n=x2-x+1;
    if(l!==x||e!==x2||y2+1!==t||n!==u-y+1||u-t<=y2-y||n<3)continue;
    out.push({x,y,n,anchor:b.color,skin:square(r,x,y,n)});
  }
  return out;
}
function grid(r,body){
  const {n,x,y}=body,rows=r.length,w=r[0].length,x0=x%n,y0=y%n;
  const width=Math.floor((w-x0)/n),height=Math.floor((rows-y0)/n);
  const point=i=>[x0+(i%width)*n,y0+Math.floor(i/width)*n];
  const neighbors=i=>[null,i<width?null:i-width,i>=(height-1)*width?null:i+width,
    i%width?i-1:null,i%width===width-1?null:i+1];
  const pos=(x-x0)/n+width*((y-y0)/n);
  const cells=range(width*height);
  const areas=r=>cells.map(i=>square(r,...point(i),n));
  return {width,height,pos,cells,n,skin:body.skin,point,neighbors,areas};
}

function target(a,n,legend){
  const pinned=legend.anchor!=null;
  const scale=pinned?n/4:(n-2)/3;
  if(!Number.isInteger(scale)||scale<1)return;
  const offset=pinned?scale:1,base=a[0];
  if(!uniform(a.slice(0,n))||!range(n).every(i=>a[i*n]===base))return;
  if(!pinned&&(!uniform(a.slice(-n))||!range(n).every(i=>a[i*n+n-1]===base)))return;
  const v=range(9).map(i=>a[(offset+Math.floor(i/3)*scale)*n+offset+(i%3)*scale]);
  if(pinned&&thick(v,legend.anchor)!==1)return;
  if(!pinned&&base!==legend.bg)return;
  if(!v.includes(base))return;
  return decode(v,base,legend.anchor);
}
const normal=(a,bg)=>{const keys=[bg];return a.map(x=>{
  if(!keys.includes(x))keys.push(x);return keys.indexOf(x);
}).join('')};
function labelTile(m,area){
  const {n,floor}=m;
  if(uniform(area))return area[0]===floor?{type:'walk'}:{type:'opaque',paint:area[0]};
  const face=target(area,n,m.legend);
  if(face&&area[0]!==floor)return {type:'goal',face};
  const ticks=range(n),sides=[ticks,ticks.map(i=>n*(n-1)+i),ticks.map(i=>n*i),ticks.map(i=>n*i+n-1)];
  // A contrasting strip on the edge of a solid wall suggests an impulse
  // perpendicular to the strip on the adjacent traversable cell.
  for(let k=0;k<sides.length;k++){
    const edge=sides[k],pigment=area[edge[0]],rest=area.filter((_,i)=>!edge.includes(i));
    if(edge.every(i=>area[i]===pigment)&&uniform(rest)&&rest[0]!==floor&&
        pigment!==floor&&rest[0]!==pigment)return {type:'strip',dir:k+1,paint:rest[0],pigment};
  }
  const inks=new Set(area.filter(x=>x!==floor));
  if(!area.includes(floor)&&inks.size<4)return;
  const marked=area.map((x,i)=>x===floor?null:i).filter(i=>i!=null);
  if(inks.size===1&&marked.length>=3&&marked.every(i=>!sides.some(edge=>edge.includes(i)))&&
      same(area,area.slice().reverse()))return {type:'supply'};
  const inset=marked.every(i=>!sides.some(edge=>edge.includes(i)));
  const palette=inks.size>=4;
  if(!inset&&!palette&&!(inks.size===2&&area.includes(floor)&&
      marked.length<n*n/2&&marked.some(i=>i<n)&&marked.some(i=>i>n+1)))return;
  if(marked.length<3)return;
  const distinct=[...inks];
  return {type:'tool',signature:normal(area,floor),count:inks.size,palette,
    tones:palette?distinct.filter(x=>thick(area,x)>1):[]};
}

function findFloor(m,areas){
  const neighbors=m.neighbors(m.pos).slice(1).filter(i=>i!=null);
  const around=neighbors.map(i=>areas[i]).filter(uniform).map(a=>a[0]);
  const votes=areas.filter(a=>!uniform(a)&&a[0]===a.at(-1)&&a[m.n-1]===a[0]&&a.at(-m.n)===a[0]).map(a=>floorColor(a))
    .filter(ink=>around.includes(ink)&&ink!==m.legend.bg);
  return floorColor(votes.length?votes:around);
}
export function seeBoard(m,source){
  const r=orientations(source,m.basis).next().value.local;
  const areas=m.areas(r);
  const body=m.cells.filter(i=>same(areas[i],m.skin));
  if(body.length!==1)return;
  const pos=body[0],tiles=areas.map((a,i)=>{
    const [x,y]=m.point(i),s=m.legend,n=m.n;
    if(i===pos)return {type:'body'};
    if((x<s.x+s.scale*3&&x+n>s.x&&y<s.y+s.scale*3&&y+n>s.y)||y<=m.line.y&&y+n>m.line.y)return;
    const t=labelTile(m,a);
    if(t&&t.type!=='goal'&&t.type!=='opaque'&&a.includes(m.veil))return;
    return t;
  });
  const face=sample(r,m.legend);
  const {dots,y,ink}=m.line;
  const quantity=dots.filter(x=>r[y][x]===ink).length;
  const supports=tiles.flatMap((t,i)=>t?.type==='tool'?[{...t,at:i}]:[]);
  const margins=m.cells.filter(i=>!tiles[i]&&thick(areas[i],m.floor)>=m.n*(m.n-1));
  return {pos,tiles,face,supports,quantity,margins};
}

export function readDisplay(source,previous){
  const candidates=[];
  for(const {local:r,basis,axes} of orientations(source)){
    const line=measureLine(r);
    if(!line)continue;
    for(const body of splitBodies(r)){
      const legend=largeGlyph(r,body.anchor);
      if(!legend)continue;
      const m={...grid(r,body),basis,axes,line,legend};
      const carried=previous&&same(previous.skin,m.skin)&&previous.skin.length===m.skin.length;
      const areas=m.areas(r);
      m.floor=carried?previous.floor:findFloor(m,areas);
      if(m.floor==null)continue;
      const read=seeBoard(m,source);
      if(!read?.face)continue;
      const walk=read.tiles.filter(t=>t?.type==='walk').length;
      const goals=read.tiles.filter(t=>t?.type==='goal').length;
      if(walk<4||(!goals&&!carried)||(!read.supports.length&&!carried))continue;
      candidates.push({m,read,score:walk+10*goals+Number(carried)*2});
    }
  }
  return candidates.sort((a,b)=>b.score-a.score)[0];
}
