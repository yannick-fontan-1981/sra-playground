// A square changes position pixel by pixel, even though legal
// destinations form a coarser lattice. Preserve both coordinate systems.
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';

const mode=a=>{
  const n=new Map();
  for(const x of a)n.set(x,(n.get(x)??0)+1);
  return [...n].sort((a,b)=>b[1]-a[1])[0]?.[0];
};
export const pixel=(m,q)=>m.X+m.pitch*(q%m.w)+m.W*(m.Y+m.pitch*Math.floor(q/m.w));
export function pointed(m,x,y){
  if(m.basis.swap)[x,y]=[y,x];
  if(m.basis.reverseX)x=m.W-1-x;
  if(m.basis.reverseY)y=m.H-1-y;
  const i=Math.floor((x-m.X)/m.pitch),j=Math.floor((y-m.Y)/m.pitch);
  if(i<0||i>=m.w||j<0||j>=m.h)return;
  return i+j*m.w;
}
export const location=(m,q)=>{
  const p=pixel(m,q),d=Math.floor(m.pitch/2);
  return m.point([p%m.W+d,Math.floor(p/m.W)+d]);
};
export const around=(m,q)=>[q%m.w+1<m.w?q+1:-1,q+m.w,q%m.w?q-1:-1,q-m.w].filter(i=>m.walk.has(i));
function stripes(g,x,y,p,vertical){
  const a=g[y][x],b=vertical?g[y][x+1]:g[y+1][x];
  if(a===b)return;
  for(let i=0;i<p;i++)for(let j=0;j<p;j++)if(g[y+i][x+j]!==((vertical?j:i)%2?b:a))return;
  return [a,b];
}
function survey(g){
  const W=g[0].length,H=g.length,stone=g[0][0];
  if(!g[0].every(v=>v===stone))return;
  let bottom=H-1;
  while(bottom>H*.7&&g[bottom].every(v=>v===stone))bottom--;
  const hud=g[bottom].flatMap((v,x)=>v!==stone?[x]:[]);
  if(hud.length<4||hud[0]>W/4||hud.at(-1)>W*.72)return;
  const span=range(bottom).filter(y=>g[y].some(v=>v!==stone));
  const Y=span[0],end=span.at(-1);
  if(Y==null||end-Y<12||Y<1)return;
  const first=g[Y],X=first.findIndex(v=>v!==stone),last=first.findLastIndex(v=>v!==stone);
  if(X<1||last-X<12)return;
  const floor=mode(g.slice(Y,end).flat().filter(v=>v!==stone));
  const band=g[end][X];
  if(floor===band||!g[end].every(v=>v===stone||v===band))return;
  for(const pitch of [4,6,8]){
    const w=(last-X+1)/pitch,h=(end-Y)/pitch;
    if(!Number.isInteger(w)||!Number.isInteger(h))continue;
    const walk=new Set(),marks=[],targets=[];
    let malformed=false;
    const wall=new Uint8Array(W*H).fill(1),colors=[];
    for(let q=0;q<w*h;q++){
      const x=X+pitch*(q%w),y=Y+pitch*Math.floor(q/w);
      if(g[y+1][x]===stone)continue;
      walk.add(q);
      const a=stripes(g,x,y,pitch,false),b=stripes(g,x,y,pitch,true);
      if(a)marks.push({q,a});
      if(b)targets.push({q,a:b});
      for(let i=y;i<y+pitch;i++)for(let j=x;j<x+pitch;j++){
        const v=g[i][j];
        if(v===stone||v===band)malformed=true;
        wall[i*W+j]=0;
        colors.push(v);
      }
    }
    if(malformed||marks.length!==1||targets.length!==1||
      marks[0].a.some((v,i)=>v!==targets[0].a[i]))continue;
    const ordinary=new Set([stone,floor,band,...marks[0].a]);
    const beam=mode(colors.filter(v=>!ordinary.has(v)));
    const body=mode(colors.filter(v=>!ordinary.has(v)&&v!==beam));
    if(body==null||beam==null)continue;
    const m={X,Y,W,H,pitch,w,h,stone,floor,band,walk,wall,ordinary,beam,body,
      start:marks[0].q,goal:targets[0].q,inks:marks[0].a};
    const poses=guards(m,g);
    if(!poses.length)continue;
    const votes=[];
    for(const {at,ends} of poses){
      for(const d of ends){
        const q=at+2*d,v=g[Math.floor(q/W)]?.[q%W];
        if(v===beam)votes.push(g[Math.floor((at+d)/W)][(at+d)%W]);
      }
    }
    m.face=mode(votes);
    if(m.face!=null)return m;
  }
}
function guards(m,g){
  const out=[],W=m.W;
  for(let y=m.Y+1;y<m.Y+m.pitch*m.h-1;y++)for(let x=m.X+1;x<m.X+m.pitch*m.w-1;x++){
    if(g[y][x]!==m.body||g[y-1][x-1]!==m.body||g[y+1][x+1]!==m.body||
      g[y+1][x-1]!==m.body||g[y-1][x+1]!==m.body)continue;
    const at=y*W+x;
    const ends=[-W,W,-1,1].filter(d=>g[Math.floor((at+d)/W)][(at+d)%W]!==m.body);
    if(ends.length!==2||ends[0]+ends[1])continue;
    const heading=ends.find(d=>g[Math.floor((at+d)/W)][(at+d)%W]===m.face);
    out.push({at,ends,heading});
  }
  return out;
}
export function sample(m,rows){
  const g=orientations(rows,m.basis).next().value.local;
  const poses=guards(m,g).filter(t=>t.heading!=null).map(t=>[t.at,t.heading]);
  const danger=new Uint8Array(m.W*m.H),exposed=new Uint8Array(m.W*m.H);
  let pos;
  for(let y=m.Y;y<m.Y+m.h*m.pitch;y++)for(let x=m.X;x<m.X+m.w*m.pitch;x++){
    const v=g[y][x],p=y*m.W+x;
    if(!m.ordinary.has(v))danger[p]=1;
    if(v===m.floor||v===m.beam)exposed[p]=1;
    if(pos==null&&v===m.inks[0]&&g[y][x+1]===v&&g[y+1]?.[x]===m.inks[1]&&
      stripes(g,x,y,m.pitch,false))pos=p;
  }
  return {poses,pos,danger,exposed};
}
export function maze(rows){
  for(const {basis,local,point} of orientations(rows)){
    const m=survey(local);
    if(!m)continue;
    m.basis=basis;m.point=point;m.first=sample(m,rows);
    if(m.first.pos!==pixel(m,m.start)||!m.first.poses.length)continue;
    return m;
  }
}
