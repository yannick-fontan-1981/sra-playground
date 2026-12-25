import {orientations} from './visual-axes.mjs';
import {components} from './terrain-panel.mjs';
import {range} from './law-program.mjs';

const box=a=>{
  const xs=a.map(p=>p[0]),ys=a.map(p=>p[1]),left=Math.min(...xs),top=Math.min(...ys);
  const w=Math.max(...xs)+1-left,h=Math.max(...ys)+1-top;
  return {x:left+(w>>1),y:top+(h>>1),w,h,full:w*h===a.length};
};
function split(g,ink,y0,y1,edge){
  const groups=[];
  let current;
  for(let x=edge;x<g[0].length;x++){
    const dots=[];
    for(let y=y0;y<y1;y++)if(g[y][x]===ink)dots.push([x,y]);
    if(!dots.length){current=undefined;continue}
    if(!current){current=[];groups.push(current)}
    current.push(...dots);
  }
  return groups;
}
function groups(dots){
  const pieces=[];
  for(const p of dots){
    const touching=pieces.filter(a=>a.some(([x,y])=>Math.abs(x-p[0])<=1&&Math.abs(y-p[1])<=1));
    if(!touching.length)pieces.push([p]);
    else{
      touching[0].push(p);
      for(const a of touching.slice(1)){
        touching[0].push(...a);pieces.splice(pieces.indexOf(a),1);
      }
    }
  }
  return pieces;
}
const mask=dots=>{
  const {x,y}=box(dots);
  return dots.map(([u,v])=>[u-x,v-y]);
};
export function roles({point,basis,local:g}){
  const w=g[0].length,h=g.length-1,panel=g[0].at(-1),meter=g[h][0];
  if(panel===meter||!g[h].every(c=>c===meter))return;
  const top=g.findIndex(row=>row.at(-1)!==panel);
  if(top<4||top>h/3)return;
  const floor=g[top].at(-1);
  if(floor===meter||g[top-1].some(c=>c!==panel))return;
  const bars=[];
  let edge=0;
  for(let i=0;i<top;i++)if(g[i][0]===floor&&(!i||g[i-1][0]!==floor)){
    const a=g[i].findIndex(c=>c!==floor);
    let b=i;
    while(g[b][0]===floor)b++;
    const n=b-i;
    if(a<n||n<3||a%n||a>w/2)return;
    const tones=range(a/n).map(k=>g[i+1][1+n*k]);
    if(new Set(tones).size!==tones.length||tones.some(c=>c===floor||c===panel))return;
    bars.push(tones);edge=Math.max(edge,a);
  }
  const cs=components(g);
  const round=cs.filter(t=>t.w===t.h&&t.w>=5&&t.y>=top&&t.area<.95*t.w*t.h&&
    t.area>.62*t.w*t.h&&t.ink!==floor);
  if(!round.length||round.some(t=>t.ink!==round[0].ink||t.w!==round[0].w))return;
  const zones=round.map(t=>({x:t.cx,y:t.cy,half:t.w>>1})),radius=round[0].w-1;
  const ranks=bars[0]??[],agents=bars[1]??[],sizes=ranks.map((_,i)=>i+1);
  const templates=[],goals=[],swatches=[...new Set(g.slice(0,top).flatMap(r=>r.slice(edge)).filter(v=>v!==panel))];
  for(const c of swatches)for(const a of split(g,c,0,top,edge)){
    const b=box(a),mobile=!b.full;
    if(b.w<2||!mobile&&b.w!==b.h)return;
    const list=mobile?agents:ranks;
    if(!list.includes(c)){
      if(list.length)return;
      list[mobile?0:b.w-1]=c;
    }
    const k=list.indexOf(c);
    goals.push({mobile,k});
    if(mobile)templates[k]=mask(a);
    else sizes[k]=b.w;
  }
  if(!goals.length||!ranks.length||bars.length>2)return;
  // Learn a new mobile silhouette from an isolated connected contour.
  // The shape may also be supplied by the demand, independently.
  const ink=round[0].ink;
  const extra=[...new Set(g.slice(top,h).flat())].filter(c=>![floor,meter,ink,...ranks].includes(c));
  for(const c of extra){
    if(round.some(t=>g[t.cy][t.cx]===c))continue;
    const dots=g.slice(top,h).flatMap((r,j)=>r.flatMap((v,i)=>v===c?[[i,j+top]]:[]));
    const a=groups(dots).find(d=>{
      const b=box(d);
      return !b.full&&b.w>=4&&b.h>=3&&b.w<=radius&&b.h<=radius;
    });
    if(!a)continue;
    if(!agents.includes(c))agents.push(c);
    templates[agents.indexOf(c)]??=mask(a);
  }
  for(const t of cs)if(t.y>=top&&t.rectangular&&t.w===t.h&&ranks.includes(t.ink))
    sizes[ranks.indexOf(t.ink)]=t.w;
  return {basis,point,w,h,top,panel,floor,meter,zones,radius,ink,agents,templates,goals,ranks,sizes};
}
export const sorted=a=>a.sort((p,q)=>p.k-q.k||p.y-q.y||p.x-q.x);
function readGlyphs(m,g,dots,k){
  const shape=m.templates[k],found=[];
  if(!shape)return;
  const ink=m.agents[k],remaining=new Set(dots.map(([x,y])=>y*m.w+x));
  while(remaining.size){
    const q=remaining.values().next().value;
    const options=[];
    for(const [dx,dy]of shape){
      const x=q%m.w-dx,y=Math.floor(q/m.w)-dy;
      const matches=[];
      let valid=true;
      for(const [i,j]of shape){
        const a=x+i,b=y+j,v=g[b]?.[a];
        if(v===ink)matches.push(b*m.w+a);
        else if(!m.ranks.includes(v)){valid=false;break}
      }
      if(valid)options.push({x,y,k,matches});
    }
    options.sort((a,b)=>b.matches.length-a.matches.length);
    if(!options.length||options[1]?.matches.length===options[0].matches.length)return;
    const {x,y,matches}=options[0];
    for(const j of matches)remaining.delete(j);
    found.push({x,y,k});
  }
  return found;
}
// Multiple same-colour squares may touch. Permit occlusion by a
// different rank only when the best visible completion is unique.
function readSquares(m,g,pts,k){
  const n=m.sizes[k],found=[];
  const free=new Set(pts.map(([x,y])=>y*m.w+x));
  for(const [x,y]of pts)if(free.has(y*m.w+x)){
    let best,ambiguous=false;
    for(let y0=Math.max(m.top,y-n+1);y0<=y;y0++)for(let x0=Math.max(0,x-n+1);x0<=x;x0++){
      let valid=true;
      const seen=[];
      for(let j=y0;j<y0+n&&valid;j++)for(let i=x0;i<x0+n;i++){
        const v=g[j]?.[i];
        if(v===m.ranks[k]&&free.has(j*m.w+i))seen.push(j*m.w+i);
        else if(v==null||v===m.ranks[k]||!m.ranks.includes(v)){valid=false;break}
      }
      if(!valid)continue;
      if(best?.seen.length===seen.length)ambiguous=true;
      if(!best||best.seen.length<seen.length){best={x0,y0,seen};ambiguous=false}
    }
    if(!best||ambiguous)return;
    for(const q of best.seen)free.delete(q);
    found.push({x:best.x0+(n>>1),y:best.y0+(n>>1),k});
  }
  return found;
}
export function population(m,g){
  const blocks=[],mobiles=[],dots=new Map();
  for(let y=m.top;y<m.h;y++)for(let x=0;x<m.w;x++){
    const c=g[y][x];
    if(!m.ranks.includes(c)&&!m.agents.includes(c))continue;
    if(!dots.has(c))dots.set(c,[]);
    dots.get(c).push([x,y]);
  }
  for(const [c,pts]of dots){
    const k=m.ranks.indexOf(c);
    if(k<0){
      const a=readGlyphs(m,g,pts,m.agents.indexOf(c));
      if(!a)return;
      mobiles.push(...a);
    }else{
      const a=readSquares(m,g,pts,k);
      if(!a)return;
      blocks.push(...a);
    }
  }
  return {blocks:sorted(blocks),mobiles:sorted(mobiles)};
}
export function attractionField(rows,memory=[]){
  for(const v of orientations(rows)){
    const m=roles(v);
    if(!m)continue;
    for(let k=0;k<m.agents.length;k++)m.templates[k]??=memory[k];
    const s=population(m,v.local);
    if(s?.blocks.length)return {...m,s};
  }
}
