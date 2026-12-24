// Metric cells are measured by pooling changes across every row/column.
// A seam invisible under two like-colored pieces can be visible elsewhere.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';

function splits(grid,start,finish,lo,hi,vertical){
  const at=(i,j)=>vertical?grid[i][j]:grid[j][i];
  const borders=[start];
  for(let i=start+1;i<finish;i++)for(let j=lo;j<hi;j++)if(at(i,j)!==at(i-1,j)){
    borders.push(i);break;
  }
  borders.push(finish);
  return borders;
}
const centered=(a,i)=>(a[i]+a[i+1])>>1;
export const center=(m,q)=>m.point([centered(m.x,q%m.w),centered(m.y,Math.floor(q/m.w))]);
export const neighbor=(m,q,d)=>{
  if(d===3&&!(q%m.w)||d===4&&q%m.w===m.w-1)return;
  const p=q+[0,-m.w,m.w,-1,1][d];
  if(p>=0&&p<m.w*m.h)return p;
};
export function readLayers(m,rows){
  const grid=orientations(rows,m.basis).next().value.local;
  let selected=-1;
  const visible=[],irregular=[];
  let outline;
  for(let q=0;q<m.w*m.h;q++){
    const j=q%m.w,i=Math.floor(q/m.w),value=grid[centered(m.y,i)][centered(m.x,j)];
    const color=m.backgrounds.has(value)?null:value;
    const marked=color!==null&&value!==grid[m.y[i]][m.x[j]];
    if(marked){
      if(selected>=0)irregular.push(selected);
      selected=q;outline=grid[m.y[i]][m.x[j]];
    }
    // Inspect the whole measured cell. A proper center reading alone
    // would miss a rigidly translated patch or a trail on the margin.
    const expected=color??[...m.backgrounds][(i+j)%2];
    let inconsistent=false;
    for(let y=m.y[i];y<m.y[i+1];y++)for(let x=m.x[j];x<m.x[j+1];x++){
      const border=x===m.x[j]||y===m.y[i]||x===m.x[j+1]-1||y===m.y[i+1]-1;
      if(grid[y][x]!==((marked&&border)?outline:expected))inconsistent=true;
    }
    if(inconsistent)irregular.push(q);
    visible.push(color);
  }
  return {selected,visible,irregular,outline};
}
export function patchBoard(rows){
  for(const {point,basis,axes,local:g} of orientations(rows)){
    const w=g[0].length;
    const frames=geometricComponents(g).filter(({bbox:[x,y,u,v],area,mask})=>u-x>w/2&&v-y>g.length/2&&
      y<g.length/4&&v<g.length-3&&area===2*(u-x+v-y)&&
      mask.every(([a,b])=>a===0||b===0||a===u-x||b===v-y));
    if(frames.length!==1)continue;
    const [a,b,u,v]=frames[0].bbox;
    const x=splits(g,a+1,u,b+1,v,false),y=splits(g,b+1,v,a+1,u,true);
    const width=x.length-1,height=y.length-1;
    if([x,y].some(b=>b.length<3||b.some((a,i)=>i&&a-b[i-1]<3)))continue;
    const blank=g.at(-1)[w-1];
    const marks=[];
    for(let i=v+1;i<g.length;i++)for(let j=Math.floor(w/2);j<w;j++){
      if(g[i][j]!==blank)marks.push([j,i,g[i][j]]);
    }
    if(!marks.length)continue;
    const right=Math.max(...marks.map(t=>t[0]));
    let left=right;
    while(marks.some(t=>t[0]===left-1))left--;
    const drawing=marks.filter(t=>t[0]>=left);
    const top=Math.min(...drawing.map(t=>t[1])),bottom=Math.max(...drawing.map(t=>t[1]));
    if(right-left<2||bottom-top<2)continue;
    const pattern=g.slice(top,bottom+1).map(r=>r.slice(left,right+1).map(c=>c===blank?null:c));
    // Empty squares alternate in both dimensions. A measured parity maps
    // each of the two neutral surfaces to transparency in the objective.
    const odd=[],even=[];
    for(let i=0;i<height;i++)for(let j=0;j<width;j++)
      ((i+j)%2?odd:even).push(g[y[i]][x[j]]);
    const mode=a=>[...new Set(a)].sort((p,q)=>a.filter(t=>t===q).length-a.filter(t=>t===p).length)[0];
    const backgrounds=new Set([mode(even),mode(odd)]);
    if(backgrounds.size!==2||!backgrounds.has(blank)||pattern.flat().some(v=>backgrounds.has(v)))continue;
    const m={x,y,width:w,height:g.length,w:width,h:height,backgrounds,pattern,axes,basis,point};
    const {visible,selected,irregular}=readLayers(m,rows);
    if(irregular.length||selected>=0||!visible.some(v=>v!==null))continue;
    return {...m,visible};
  }
}

export function patchTargets(m){
  const {x,y,pattern}=m,width=pattern[0].length,height=pattern.length;
  const options=[];
  const max=Math.floor(Math.min((x.at(-1)-x[0])/width,(y.at(-1)-y[0])/height));
  for(let scale=1;scale<=max;scale++)for(const a of x)for(const b of y){
    if(!x.includes(a+scale*width)||!y.includes(b+scale*height))continue;
    const demand=range(m.w*m.h).map(()=>null);
    let valid=true;
    for(let i=y.indexOf(b);y[i]<b+scale*height&&valid;i++)
      for(let j=x.indexOf(a);x[j]<a+scale*width&&valid;j++){
        const value=pattern[Math.floor((y[i]-b)/scale)][Math.floor((x[j]-a)/scale)];
        for(let v=y[i];v<y[i+1]&&valid;v++)for(let u=x[j];u<x[j+1];u++){
          if(pattern[Math.floor((v-b)/scale)][Math.floor((u-a)/scale)]!==value){valid=false;break}
        }
        demand[i*m.w+j]=value;
      }
    if(valid)options.push({demand,scale,at:[a,b]});
  }
  return options;
}
