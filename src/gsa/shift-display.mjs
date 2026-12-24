// Repeated framed editors and repeated pairs of swatches are different
// coordinate systems. The small color tag locates an operator in a room,
// not their panel in the editor. Geometry and all colors are local.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';
const square=(g,x,y,n)=>g.slice(y,y+n).flatMap(r=>r.slice(x,x+n));
const mode=a=>[...new Set(a)].map(t=>[t,a.filter(q=>q===t).length]).sort((a,b)=>b[1]-a[1])[0][0];
const rect=t=>({x:t.bbox[0],y:t.bbox[1],w:t.bbox[2]-t.bbox[0]+1,h:t.bbox[3]-t.bbox[1]+1,c:t.color,a:t.area});
const ring=({w,h,a})=>2*(w+h-2)===a;
const byY=(a,b)=>a.y-b.y||a.x-b.x;
const byX=(a,b)=>a.x-b.x;
function structure(g){
  const parts=geometricComponents(g).map(rect);
  const panels=parts.filter(t=>t.x>g[0].length/2&&t.w>t.h&&t.h>=8&&ring(t)).sort(byY);
  const k=panels.length;
  if(k<2||k>5)return;
  const {w,h,x}=panels[0],pitch=(h-2)/k,n=pitch-2;
  if(!Number.isInteger(n)||n<3||!(n%2)||w-2!==(k+2)*pitch||
    panels.some(t=>t.w!==w||t.h!==h||t.x!==x))return;
  const bg=mode(g.slice(panels[0].y+1,panels[0].y+h-1).flatMap(r=>r.slice(x+1,x+w-1)));
  const bars=parts.filter(t=>t.a===t.w*t.h&&t.x+t.w<x&&t.w>w/2&&t.h<n&&t.y+t.h<panels[0].y).sort(byY);
  if(bars.length!==2||bars[0].w!==bars[1].w)return;
  const stamps=parts.filter(t=>t.w===n&&t.h===n&&t.x<x&&t.a===n*n);
  // Across rooms, the first aligned swatch is the input and the second
  // the proposed product. The separated right column labels each sink.
  const first=Math.min(...stamps.map(t=>t.x)),from=stamps.filter(t=>t.x===first).sort(byY);
  const last=Math.max(...stamps.map(t=>t.x)),fuel=stamps.filter(t=>t.x===last).sort(byY);
  if(from.length!==k||fuel.length!==k)return;
  const inks=from.map(t=>t.c);
  if(new Set(inks).size!==k||fuel.some(f=>!inks.includes(f.c)))return;
  const to=from.map(t=>stamps.filter(q=>q.y===t.y&&q.x>t.x&&q.x<last).sort(byX)[0]);
  if(to.some(t=>!t||!inks.includes(t.c)))return;
  const middle=n>>1;
  const tags=panels.map(t=>g[t.y+Math.floor(t.h/2)][t.x-n]);
  if(new Set(tags).size!==k||tags.includes(bg))return;
  const slots=from.map((t,i)=>parts.filter(q=>q.w===n&&q.h===n&&q.x>=first&&q.x+n<=last&&
    q.y>=t.y+n&&q.y<(from[i+1]?.y??g.length)&&((q.a===n*n&&inks.includes(q.c))||
      (ring(q)&&g[q.y+middle][q.x+middle]===bg))).sort(byY));
  if(slots.some(t=>!t.length))return;
  const actors=[];
  for(const panel of panels){
    let dot;
    for(let j=1;j<g.length-1;j++)for(let i=1;i<x-n;i++)
      if(g[j][i-1]===panel.c&&g[j][i+1]===panel.c&&g[j-1][i]===panel.c&&
        g[j+1][i-1]===panel.c&&g[j+1][i+1]===panel.c&&g[j][i]!==panel.c){
        dot={x:i,y:j,mark:g[j][i]};
      }
    if(!dot)return;
    actors.push(dot);
  }
  const selected=actors[0].mark;
  if(actors.some(t=>t.mark!==selected))return;
  const gauge=bars[0].w;
  const m={k,inks,actors,tags,selected,slots,panels,bg,bars,gauge,n,pitch,from,fuel,
    cap:slots.map(t=>t.length),source:range(k),delay:range(k).map(()=>0),product:to.map(t=>inks.indexOf(t.c)),requires:fuel.map(t=>inks.indexOf(t.c)),
    flames:fuel.map(t=>({x:t.x,y:t.y-n-1,ready:square(g,t.x,t.y-n-1,n).join()}))};
  return m;
}
export const pointer=(m,i,j,col)=>m.point([m.panels[i].x+1+(m.pitch>>1)+col*m.pitch,
  m.panels[i].y+1+(m.pitch>>1)+j*m.pitch]);
export function button(m,x,y){
  for(let i=0;i<m.k;i++)for(let j=0;j<m.k;j++)for(let col=0;col<m.k+2;col++){
    const [u,v]=pointer(m,i,j,col);
    if(2*Math.max(Math.abs(u-x),Math.abs(v-y))<m.n)return [i,j,col];
  }
}
export function readShift(m,rows){
  const g=orientations(rows,m.basis).next().value.local;
  const {panels,k,pitch,n,inks,selected,bars,bg}=m;
  const where=[],configs=[],visible=[];
  for(const t of panels){
    const loc=m.tags.indexOf(g[t.y+Math.floor(t.h/2)][t.x-n]);
    if(loc<0)return;
    where.push(loc);
    const cfg={input:-1,mode:-1,args:range(k).map(()=>-1)},cells=[];
    for(let j=0;j<k;j++)for(let col=0;col<k+2;col++){
      const x=t.x+1+col*pitch,y=t.y+1+j*pitch;
      const field=square(g,x+1,y+1,n);
      if(field.every(c=>c===bg))continue;
      const line=g[y][x];
      cells.push([j,col]);
      if(col===0&&line===selected)cfg.input=j;
      if(col===1&&line===selected)cfg.mode=j;
      if(col>=2&&line!==bg)cfg.args[j]=col-2;
    }
    configs.push(cfg);visible.push(cells);
  }
  const contents=m.slots.map(room=>room.map(t=>inks.indexOf(g[t.y][t.x])));
  const stock=contents.map(cells=>range(k).map(ink=>cells.filter(v=>v===ink).length));
  const hot=m.flames.map(t=>Number(square(g,t.x,t.y,n).join()!==t.ready));
  const meter=bars.map(t=>g[t.y].slice(t.x,t.x+t.w).filter(v=>v===t.c).length);
  const people=panels.map(({c})=>{
    for(let y=1;y<g.length-1;y++)for(let x=1;x<panels[0].x-n;x++)
      if(g[y][x-1]===c&&g[y][x+1]===c&&g[y-1][x]===c&&g[y+1][x-1]===c&&g[y+1][x+1]===c&&
        g[y][x]===selected)return [x,y];
    return null;
  });
  return {stock,where,hot,configs,visible,contents,people,reserve:meter[0],progress:m.gauge-meter[1]};
}
export function shiftDisplay(rows){
  for(const {local,point,basis} of orientations(rows)){
    const m=structure(local);
    if(!m||m.k!==3)continue;
    Object.assign(m,{point,basis});
    const state=readShift(m,rows);
    if(!state||state.stock.some(a=>!a.some(Boolean)))continue;
    m.count=state.stock.flat().reduce((a,b)=>a+b,0);
    return {...m,state};
  }
}
