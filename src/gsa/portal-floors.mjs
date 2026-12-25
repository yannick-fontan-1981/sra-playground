import {orientations} from './visual-axes.mjs';
import {directions,range} from './law-program.mjs';

export const opposite=[0,2,1,4,3];
export const ways=[1,2,3,4];
export function adjacent(m,p,d){
  const [i,j]=directions[d],x=p%m.n+i,y=Math.floor(p/m.n)+j;
  if(x>=0&&y>=0&&x<m.n&&y<m.n)return x+y*m.n;
}
const same=a=>a.length>0&&a.every(t=>t===a[0]);
function floors(g,size){
  const all=g.slice(0,size).map(r=>r.slice(size)),back=all[0][0];
  const ticks=[];
  let last;
  for(const [y,r] of all.entries()){
    const v=r[r.length>>1];
    if(v===back){last=undefined;continue}
    const bold=same(r);
    if(!bold&&(r[0]!==back||r.at(-1)!==back))return;
    if(!last||last.v!==v||last.bold!==bold){
      last={v,bold,y,h:0};ticks.push(last);
    }
    last.h++;
  }
  if(ticks.length<2||ticks.filter(t=>t.bold).length!==1||
      new Set(ticks.map(t=>t.h)).size!==1||ticks[0].h<2)return;
  ticks.reverse();
  return {ticks,z:ticks.findIndex(t=>t.bold),passive:ticks.find(t=>!t.bold).v,
    active:ticks.find(t=>t.bold).v,back};
}
// Strip normal and position of the common band determine the approach
// side. Ignore the centre: the cursor masks it on a landing.
export function face(patch,m){
  const n=patch.length;
  for(const vertical of [false,true]){
    const lines=vertical?range(n).map(i=>patch.map(r=>r[i])):patch;
    if(!lines.every(r=>r[0]===r.at(-1))||!same(lines[0])||!same(lines.at(-1)))continue;
    const v=lines.map(r=>r[0]);
    if(new Set(v).size<3)continue;
    const start=v[0]===m.passive,end=v.at(-1)===m.passive;
    if(start===end)continue;
    const dir=vertical?(start?3:4):(start?1:2);
    const outer=start?v.at(-1):v[0];
    if(outer!==m.active&&outer!==m.back)continue;
    return {dir,dz:outer===m.active?1:-1};
  }
}
function mapRegions(m,land){
  const group=new Map();
  for(const p of land)if(!group.has(p)){
    const queue=[p];
    group.set(p,p);
    for(const u of queue)for(const d of ways){
      const q=adjacent(m,u,d);
      if(land.has(q)&&!group.has(q)){group.set(q,p);queue.push(q)}
    }
  }
  return group;
}
export function readFloor(m,g){
  const {size,n,pitch,ground,actor,goalInk}=m;
  const active=m.ticks.flatMap(({y},i)=>g[y]?.[size]===m.active?[i]:[]);
  if(active.length!==1)return;
  const z=active[0],land=new Set(),links=new Map();
  let p,goal,other;
  for(let i=0;i<n*n;i++){
    const x=(i%n)*pitch+1,y=Math.floor(i/n)*pitch+1;
    const patch=g.slice(y,y+pitch-1).map(r=>r.slice(x,x+pitch-1));
    const rim=[...patch[0],...patch.at(-1),...patch.slice(1,-1).flatMap(r=>[r[0],r.at(-1)])];
    const middle=patch.slice(1,-1).flatMap(r=>r.slice(1,-1));
    if(!same(middle)&&same(rim))return;
    if(same(middle)&&middle[0]===actor){
      if(p!=null)return;
      p=i;
    }
    if(same(rim)){
      if(ground!=null&&rim[0]!==ground)continue;
      if(ground==null&&i!==p&&middle[0]===rim[0])continue;
      land.add(i);
      if(middle[0]!==actor&&middle[0]!==rim[0]){
        if(goal!=null||goalInk!=null&&middle[0]!==goalInk)return;
        goal=i;other=middle[0];
      }
    }else{
      const link=face(patch,m);
      if(!link||z+link.dz<0||z+link.dz>=m.ticks.length)return;
      links.set(i,link);
    }
  }
  if(p==null||!land.has(p)&&!links.has(p))return;
  const bar=g[size].slice(m.bar.x,m.bar.x+m.bar.w);
  const remaining=bar.filter(t=>t!==m.wall).length;
  const region=mapRegions(m,land);
  const pattern=[...land].join()+':'+[...links].map(([q,v])=>[q,v.dir,v.dz].join()).join('/');
  return {z,p,land,goal,other,links,region,pattern,remaining};
}
export function portalFloors(rows){
  for(const {local:g,axes,basis} of orientations(rows)){
    const edge=g[0][0],size=g[0].findIndex(t=>t!==edge);
    if(size<g.length*.6||size>=g.length-1||size>g[0].length-3||
        !g[size-1]?.slice(0,size).every(v=>v===edge))continue;
    const rail=floors(g,size);
    if(!rail||rail.active===rail.passive)continue;
    const seams=g[1].slice(0,size).flatMap((v,i)=>v===edge?[i]:[]);
    const pitch=seams[1],wall=g[1][1];
    if(seams.length<5||pitch<4||seams.some((x,i)=>x!==pitch*i)||seams.at(-1)!==size-1)continue;
    const line=g[size],x=line.findIndex(v=>v!==line[0]);
    if(x<1||line.at(-1)!==line[0])continue;
    const actor=line[x],len=line.lastIndexOf(actor)-x+1;
    if(len<size*.6||!same(line.slice(x,x+len)))continue;
    const m={axes,basis,size,n:seams.length-1,pitch,actor,wall,bar:{x,w:len},...rail};
    // Locate the mobile on the ground independently of the destination.
    const first=readFloor(m,g);
    if(!first||first.goal==null||!first.links.size||!first.land.has(first.p))continue;
    m.goalInk=first.other;
    m.ground=g[Math.floor(first.p/m.n)*pitch+1][(first.p%m.n)*pitch+1];
    if(new Set([actor,m.ground,m.goalInk,m.wall,edge]).size!==5)continue;
    const v=readFloor(m,g);
    if(!v||!v.land.has(v.goal))continue;
    m.initial={z:v.z,p:v.p,entry:0};
    m.s=m.initial;m.goal={z:v.z,p:v.goal};
    m.maps=new Map([[v.z,v]]);
    return m;
  }
}
