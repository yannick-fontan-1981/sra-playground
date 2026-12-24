// Positions are in cell units. All neighbors are considered BEFORE
// projection onto the evaluated mask, including those in its holes.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';

const mode=a=>{
  const histogram=new Map();
  for(const v of a)histogram.set(v,1+(histogram.get(v)??0));
  return [...histogram].sort((a,b)=>b[1]-a[1])[0]?.[0];
};
export const xy=(m,p)=>[p%m.width,Math.floor(p/m.width)];
export const cell=(m,x,y)=>x>=0&&x<m.width&&y>=0&&y<m.height?y*m.width+x:undefined;
export const center=(m,p)=>m.point(xy(m,p).map((v,i)=>m.zero[i]+m.pitch*v+Math.floor(m.n/2)));
export const neighbors=(m,p)=>m.adjacent[p];
export function signature(m,filled,p){
  const sides=neighbors(m,p).map((q,d)=>q!=null&&filled.has(q)?d+1:0).filter(Boolean);
  return sides.length===1?'side'+sides[0]:'degree'+sides.length;
}
function separate(m,mask){
  const unseen=new Set(mask),zones=[];
  while(unseen.size){
    const p=unseen.values().next().value;
    const part=new Set([p]);
    for(const t of part){
      unseen.delete(t);
      for(const q of m.adjacent[t])if(unseen.has(q))part.add(q);
    }
    zones.push(part);
  }
  return zones;
}
function lower(rows){
  const w=rows[0].length;
  return rows.findIndex((t,i)=>i>rows.length/2&&i+2<rows.length&&t.every(c=>c===t[0])&&
    rows[i-1].filter(v=>v!==t[0]).length>w/2&&rows[i+1].filter(v=>v!==t[0]).length>w/2);
}
export function neighborhoodBoard(rows){
  const w=rows[0].length,h=rows.length;
  if(!rows.some(t=>t.every(c=>c===t[0]))&&!range(w).some(i=>rows.every(t=>t[i]===rows[0][i])))return;
  for(const {basis,point,axes,local:r} of orientations(rows)){
    const split=lower(r);
    if(split<0)continue;
    const zone=r[split][0],space=mode(r.slice(0,split).flat());
    if(zone===space)continue;
    const parts=geometricComponents(r);
    const labels=parts.filter(({area,bbox:[x,y,u,v],mask})=>x>w/2&&y>split&&u-x>=3&&v-y>=3&&
      area===2*(u-x+v-y)&&mask.every(([a,b])=>a===0||b===0||a===u-x||b===v-y));
    if(labels.length!==1)continue;
    const rects=parts.filter(t=>t.bbox[1]<split&&t.rectangular&&t.color!==space&&
      t.bbox[2]-t.bbox[0]===t.bbox[3]-t.bbox[1]&&t.area>1);
    const n=mode(rects.map(t=>t.bbox[2]-t.bbox[0]+1));
    if(!n)continue;
    const blocks=rects.filter(t=>t.area===n*n),pitch=n+1;
    const zero=[0,1].map(i=>mode(blocks.map(t=>t.bbox[i]%pitch)));
    if(!blocks.every(t=>t.bbox[0]%pitch===zero[0]&&t.bbox[1]%pitch===zero[1]))continue;
    const width=Math.floor((r[0].length-zero[0]-n)/pitch)+1;
    const height=Math.floor((split-zero[1]-n)/pitch)+1;
    const m={basis,point,axes,width,height,space,zone,n,pitch,zero};
    m.adjacent=range(width*height).map(p=>{
      const [x,y]=xy(m,p);
      return [cell(m,x,y-1),cell(m,x,y+1),cell(m,x-1,y),cell(m,x+1,y)];
    });

    const mask=new Set(),items=new Map();
    for(const {bbox:[x,y],color} of blocks){
      const p=cell(m,(x-zero[0])/pitch,(y-zero[1])/pitch);
      if(color===zone)mask.add(p);else items.set(p,color);
    }
    if(!mask.size||items.size<2)continue;
    const [left,top,right,bottom]=labels[0].bbox;
    if((right-left-1)%pitch||(bottom-top-1)%pitch)continue;
    const bounds=[(right-left-1)/pitch,(bottom-top-1)/pitch];
    const pattern=[];
    for(let j=0;j<bounds[1];j++)for(let i=0;i<bounds[0];i++){
      const ink=r[top+1+j*pitch][left+1+i*pitch];
      if(ink!==space)pattern.push({i,j,ink});
    }
    if(!pattern.length||pattern.length>items.size||pattern.length>mask.size)continue;
    const zones=separate(m,mask);
    return {...m,zones,bounds,pattern,items,filled:new Set(items.keys())};
  }
}
export function observeZone(m,rows){
  const r=orientations(rows,m.basis).next().value.local;
  const items=new Map();
  let selected;
  const k=Math.floor(m.n/2);
  for(let y=0;y<m.height;y++)for(let x=0;x<m.width;x++){
    const a=m.zero[0]+x*m.pitch,b=m.zero[1]+y*m.pitch;
    const ink=r[b][a];
    if(ink===m.space||ink===m.zone)continue;
    const p=cell(m,x,y);
    items.set(p,ink);
    if(r[b+k][a+k]!==ink)selected=p;
  }
  return {items,selected,filled:new Set(items.keys())};
}
