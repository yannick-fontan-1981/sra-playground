import {orientations} from './visual-axes.mjs';
import {tips} from './linked-rods.mjs';

// Score visible material, never the hidden section of a clipped shape.
// Target rings and button glyphs can occlude a body or its cap.
export function projection(m){
  const w=m.width,blocked=new Set();
  for(const t of m.boxes)for(let y=t.y;y<=t.v;y++)for(let x=t.x;x<=t.u;x++)blocked.add(y*w+x);
  for(const [x,y] of m.targets)for(const k of [1,-1,w,-w])blocked.add(y*w+x+k);
  const moving=new Set([m.cap,m.mark,...m.rods.map(t=>t.ink)]);
  const visible=(x,y)=>x>=0&&x<w&&y>=0&&y<m.height-1&&!blocked.has(y*w+x);
  m.aperture={blocked,moving,visible};
}
const ordered=a=>a.sort((x,y)=>x[0]-y[0]);
function pack(m,pixels){
  const {width:w}=m;
  const spans=[],markers=[];
  let prior;
  for(const [loc,ink] of pixels){
    if(ink===m.mark)markers.push(loc);
    const x=loc%w,y=Math.floor(loc/w);
    if(prior&&prior[0]===ink&&prior[1]===y&&prior[3]+1===x)prior[3]=x;
    else{prior=[ink,y,x,x];spans.push(prior)}
  }
  return {markers,spans};
}
export function measure(m,rows){
  const g=orientations(rows,m.basis).next().value.local;
  const pixels=[];
  const {visible,moving}=m.aperture;
  for(let y=0;y<g.length;y++)for(let x=0;x<g[y].length;x++){
    if(moving.has(g[y][x])&&visible(x,y))pixels.push([y*m.width+x,g[y][x]]);
  }
  return pack(m,pixels);
}
export function depict(m,s){
  const {visible}=m.aperture,pixels=new Map();
  for(const t of s){
    for(let k=0;k<t.len;k++){
      const x=t.x+t.dx*k*m.n,y=t.y+t.dy*k*m.n;
      for(let j=-m.r;j<=m.r;j++)for(let i=-m.r;i<=m.r;i++){
        if(!visible(x+i,y+j))continue;
        const root=!k&&!t.passive&&!t.hub&&i*t.dx+j*t.dy===-m.r;
        pixels.set((y+j)*m.width+x+i,root?m.cap:t.ink);
      }
    }
  }
  for(const [x,y] of tips(m,s))if(visible(x,y))pixels.set(y*m.width+x,m.mark);
  return pack(m,ordered([...pixels]));
}
