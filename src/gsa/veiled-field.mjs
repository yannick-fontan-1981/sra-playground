// A repeated masonry motif gives a cell lattice even across a blanket
// of animated texture. A receiver, a request and a carrier occupy different
// layers. The four corners may overprint a moving silhouette.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';
const mode=a=>{
  const f=new Map();
  for(const v of a)f.set(v,(f.get(v)??0)+1);
  return [...f].sort((a,b)=>b[1]-a[1])[0]?.[0];
};
const at=(g,x,y)=>g.slice(y,y+4).flatMap(t=>t.slice(x,x+4));
const same=(a,b)=>a.every((v,i)=>v===b[i]);
const corners=[0,3,12,15],sides=[1,2,4,7,8,11,13,14];
export function blocks(m,g){
  return range(m.w*m.h).map(q=>at(g,m.x+4*(q%m.w),m.y+4*Math.floor(q/m.w)));
}
const dist=(a,v)=>a.reduce((s,b)=>s+Number(v===b),0);
function receiver(m,q,a){
  const x=q%m.w;
  if(x>0&&x<m.w-1)return;
  const p=x?[2,7,11,14]:[1,4,8,13],ink=mode(p.map(i=>a[i]));
  if([m.floor,m.back,m.stone,m.veil].includes(ink)||dist(p.map(i=>a[i]),ink)<3)return;
  if(a[12+(x?1:2)]!==ink||a[x?1:2]!==ink)return;
  return ink;
}
function masonry(g,centers){
  const row=centers.filter(t=>t.y===Math.min(...centers.map(u=>u.y))).sort((a,b)=>a.x-b.x);
  if(row.length<6||row[0].y>g.length/5||row.some((t,i)=>t.x!==row[0].x+4*i))return;
  const x=row[0].x-1,y=row[0].y-1,w=row.length;
  if(x<0||y<0)return;
  const wall=at(g,x,y);
  if(wall[0]===wall[5]||wall[0]===g[0][0]||dist(wall,wall[0])!==12)return;
  let last=y+4;
  while(last+4<=g.length&&same(wall,at(g,x,last))&&same(wall,at(g,x+4*(w-1),last)))last+=4;
  const h=(last-y)/4;
  if(h<6||last+4>g.length||!range(w).every(i=>same(wall,at(g,x+4*i,last-4))))return;
  return {x:x+4,y:y+4,w:w-2,h:h-2,wall,bottom:last,back:g[0][0]};
}
function requests(m,g){
  const marks=[];
  for(let y=m.bottom;y<=g.length-4;y++)for(let x=Math.floor(g[0].length/4);x<=g[0].length-4;x++){
    const a=at(g,x,y),bg=a.at(-1);
    if(a.some(t=>t===m.back)||bg===m.floor||!a.includes(m.floor)||a.some(t=>t!==m.floor&&t!==bg))continue;
    if(g[y-1]?.[x]!==m.back||g[y][x-1]!==m.back)continue;
    const mask=a.flatMap((v,i)=>v===m.floor?[i]:[]);
    if(mask.length>=2&&mask.length<9)marks.push({mask,x,y,bg});
  }
  if(!marks.length)return;
  const clocks=[];
  const y=marks[0].y;
  for(let x=0;x<marks[0].x-1;x++)if(g[y][x]!==m.back&&g[y][x+1]===g[y][x]&&g[y+1][x]===g[y][x]&&g[y][x-1]===m.back)
    clocks.push([x,y]);
  if(clocks.length<2)return;
  m.needle=g[y][clocks[0][0]];m.clocks=clocks;
  return marks;
}
function carrier(m,cells){
  return cells.findIndex(a=>a[0]===m.needle&&corners.every(i=>a[i]===m.needle));
}
function read(m,g,cells){
  const wall=new Set(),hidden=new Set(),docks=[],distinct=[];
  for(const [q,a] of cells.entries()){
    if(same(m.wall,a)){wall.add(q);continue}
    const ink=receiver(m,q,a);
    if(ink!=null)docks.push([q,ink]);
    if(dist(a,m.veil)>=8)hidden.add(q);
    const k=mode(a);
    if(![m.floor,m.stone,m.veil,m.back,m.warning].includes(k)&&dist(a,k)>=13)distinct.push(q);
  }
  return {wall,hidden,docks,distinct};
}
function occurrence(m,a,r,q,position){
  const mask=r.mask.filter(i=>!corners.includes(i));
  const ink=mode(mask.map(i=>a[i]).filter(v=>v!==m.warning));
  if([m.floor,m.veil,m.stone,m.back,m.warning,m.needle].includes(ink)||ink==null)return;
  const occluded=i=>a[i]===m.warning&&r.candidates?.has(ink);
  if(!r.mask.every(i=>a[i]===ink||occluded(i)||corners.includes(i)&&q===position))return;
  if(a.some((v,i)=>v===ink&&!r.mask.includes(i)&&![5,6,9,10].includes(i)))return;
  return ink;
}
export function signals(m,rows,position){
  const g=orientations(rows,m.basis).next().value.local,cells=blocks(m,g);
  const carriers=[],active=[],moves=[],dangers=[],levers=[],marked=[];
  for(const [q,a] of cells.entries()){
    if(m.blocked.has(q))continue;
    const at=m.docks.get(q),ink=at!=null?receiver(m,q,a):undefined;
    if(ink!=null&&ink!==m.warning)active.push(q);
    const v=a[0],halo=corners.every(j=>a[j]===v);
    if(halo&&![m.back,m.warning,m.floor,m.veil,m.stone,m.leverInk].includes(v)&&
      (v===m.needle||dist(a,v)===4))carriers.push(q);
    if(m.leverInk!=null&&dist(a,m.leverInk)>=10)levers.push(q);
    // Remove the known edge of an unlit receptacle and the stationary
    // stop marker before looking for moving warning silhouettes.
    if(at==null&&sides.filter(i=>a[i]===m.warning).length>=6)marked.push(q);
    if(!m.forbidden.has(q)){
      const count=a.filter((t,i)=>t===m.warning&&
        (at==null||!m.cupPixels.get(q).includes(i))).length;
      if(count>=2)dangers.push(q);
    }
    for(const [id,r] of m.requests.entries()){
      const hue=occurrence(m,a,r,q,position);
      if(hue!=null&&(!r.candidates||r.candidates.has(hue)))moves.push({id,q,hue});
    }
  }
  const done=m.requests.map(r=>g[r.y+3][r.x+3]!==r.bg);
  const phase=m.clocks.findIndex(([x,y])=>g[y][x]===m.needle);
  return {carriers,active,moves,dangers,levers,done,phase,marked};
}
export function field(rows){
  const centers=geometricComponents(rows).filter(({bbox:[x,y,u,v],area})=>u===x+1&&v===y+1&&area===4);
  if(centers.length<20)return;
  for(const {local:g,basis,axes} of orientations(rows)){
    const cs=centers.map(t=>{
      let [x,y]=t.bbox;
      if(basis.swap)[x,y]=[y,x];
      if(basis.reverseX)x=g[0].length-2-x;
      if(basis.reverseY)y=g.length-2-y;
      return {x,y,ink:t.color};
    });
    const color=mode(cs.map(t=>t.ink));
    const m=masonry(g,cs.filter(t=>t.ink===color));
    if(!m)continue;
    m.basis=basis;m.axes=axes;m.stone=m.wall[0];
    const cells=blocks(m,g),ordinary=cells.filter(a=>!same(a,m.wall));
    const top=ordinary.map(a=>mode(a));
    m.floor=mode(top);
    m.veil=mode(top.filter(t=>t!==m.floor));
    m.requests=requests(m,g);
    if(!m.requests)continue;
    m.start=carrier(m,cells);
    if(m.start<0)continue;
    const basics=read(m,g,cells);
    if(basics.docks.length<2)continue;
    m.warning=mode(basics.docks.map(t=>t[1]));
    m.docks=new Map(basics.docks);
    m.cupPixels=new Map(basics.docks.map(([q])=>[q,q%m.w?[1,2,3,7,11,13,14,15]:[0,1,2,4,8,12,13,14]]));
    m.blocked=basics.wall;
    m.hidden=basics.hidden;
    m.forbidden=new Set(cells.flatMap((a,q)=>!m.docks.has(q)&&
      sides.filter(i=>a[i]===m.warning).length>=6?[q]:[]));
    // Fill holes in a nearly rectangular texture only where a stop
    // marker hides the texture. Do not add ordinary floor to the veil.
    for(const q of m.forbidden)if(cells[q].includes(m.veil))m.hidden.add(q);
    m.leverInk=basics.distinct.map(q=>mode(cells[q])).find(t=>t!==m.warning);
    const o=signals(m,rows,m.start);
    if(o.phase<0||!o.carriers.includes(m.start)||!o.moves.length)continue;
    for(const [i,r] of m.requests.entries())r.candidates=new Set(o.moves.filter(t=>t.id===i).map(t=>t.hue));
    m.first=o;
    return m;
  }
}
