import {orientations} from './visual-axes.mjs';

export const center=r=>[(r.x0+r.x1)>>1,(r.y0+r.y1)>>1];
export const contains=(r,x,y)=>!!r&&x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1;
const area=r=>r.w*r.h;
function bounds(points){
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  for(const [x,y] of points){
    x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
  }
  return {x0,y0,x1,y1,w:x1-x0+1,h:y1-y0+1};
}
function islands(g,filter){
  const w=g[0].length,pixels=new Set(),out=[];
  for(const [y,row] of g.entries())for(const [x,c] of row.entries())if(filter(c,x,y))pixels.add(x+y*w);
  for(const p of pixels){
    const q=[p],points=[];pixels.delete(p);
    for(const r of q){
      const x=r%w,y=Math.floor(r/w);
      points.push([x,y]);
      for(const d of [-w,w,-1,1]){
        if(d===-1&&!x||d===1&&x===w-1)continue;
        if(pixels.delete(r+d))q.push(r+d);
      }
    }
    out.push({...bounds(points),points});
  }
  return out.sort((a,b)=>area(b)-area(a));
}
const raster=(g,r)=>g.slice(r.y0,r.y1+1).flatMap(v=>v.slice(r.x0,r.x1+1));
function tool(m,g){
  const {canvas,air,palette,base}=m;
  const shapes=islands(g,(c,x,y)=>y>=base&&y<g.length-1&&c!==air&&!contains(canvas,x,y));
  const [large,small]=shapes;
  if(!large||shapes.length>2)return;
  const painted=large.points.map(([x,y])=>g[y][x]).filter(c=>palette.has(c));
  if(!painted.length||new Set(painted).size!==1)return;
  const ink=painted[0];
  const [x,y]=center(large),[cx,cy]=center(canvas);
  const classify=d=>Math.abs(d)<m.n/2?0:Math.sign(d);
  const pose=[classify(x-cx),classify(y-cy)];
  if(!pose.some(Boolean))return;
  const nib=small?.points.filter(([x,y])=>g[y][x]===ink);
  return {ink,pose,...(nib?.length?{small:bounds(nib)}:{})};
}
export function panelReading(m,rows){
  const g=orientations(rows,m.basis).next().value.local;
  const v=tool(m,g);
  if(!v)return;
  return {...v,raster:raster(g,m.canvas),model:raster(g,m.model)};
}
export function paintingPanel(rows){
  for(const {local:g,basis,axes,point} of orientations(rows)){
    const air=g[0][0],w=g[0].length,h=g.length;
    const side=g[0].findIndex(c=>c!==air);
    if(side<6||side>=Math.min(w,h)/2)continue;
    const rim=g[0][side];
    if(!g[side].slice(0,side+1).every(c=>c===rim)||
       g.slice(0,side).some(r=>r[side]!==rim||r[0]!==air))continue;
    const base=g.findIndex((r,y)=>y>side&&r[0]!==rim);
    if(base<=side)continue;
    const panel=islands(g,(c,x,y)=>x<side&&y<side&&c!==air);
    if(panel.length!==1)continue;
    const model=panel[0],n=model.w;
    if(n<4||n!==model.h||area(model)!==model.points.length)continue;
    const samples=islands(g,(c,x,y)=>y<side&&x>base&&c===rim);
    const palette=new Map();
    for(const a of samples){
      if(a.w<3||a.w!==a.h||a.points.length!==4*(a.w-1))continue;
      const [x,y]=center(a),ink=g[y][x];
      if(ink!==rim&&ink!==air)palette.set(ink,{...a,at:point([x,y])});
    }
    if(palette.size<2||model.points.some(([x,y])=>!palette.has(g[y][x])))continue;
    const zones=islands(g,(c,x,y)=>y>=base&&y<h-1&&palette.has(c));
    const choices=zones.filter(r=>r.w===n&&r.h===n&&r.points.length===n*n);
    if(choices.length!==1)continue;
    const m={basis,axes,point,w,h,n,air,rim,model,palette,base,canvas:choices[0]};
    const first=panelReading(m,rows);
    if(!first||first.pose.every(Boolean))continue;
    m.goal=first.model;
    m.s=first;
    if(first.small){
      const {w,h}=first.small;
      m.detail={width:Math.max(w,h),depth:Math.min(w,h)};
    }
    return m;
  }
}
export function locate(m,data){
  let {x,y}=data;
  if(m.basis.swap)[x,y]=[y,x];
  if(m.basis.reverseX)x=m.w-1-x;
  if(m.basis.reverseY)y=m.h-1-y;
  for(const [ink,r]of m.palette)if(contains(r,x,y))return {ink};
  if(contains(m.s.small,x,y))return {apply:'detail'};
  return {};
}
