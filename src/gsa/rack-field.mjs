import {orientations} from './visual-axes.mjs';
import {components} from './terrain-panel.mjs';
import {range} from './law-program.mjs';

export const point=(m,q)=>[m.left+q%m.w*m.n,m.top+Math.floor(q/m.w)*m.n];
export const grip=(m,t,p)=>t.v?[m.left+p*m.n,m.top-m.n]:[m.left-m.n,m.top+p*m.n];
export const center=(m,[x,y])=>[x+m.n/2,y+m.n/2];
export const at=(m,t,p,k)=>t.v?k*m.w+p:p*m.w+k;
const ink=(g,[x,y])=>g[y]?.[x];
function layer(m,g,t,p){
  const count=t.v?m.h:m.w,a=[];
  for(let j=0;j<count;j++){
    const [x,y]=point(m,at(m,t,p,j));
    const c=t.v?g[y][x+m.n/2-1]:g[y+m.n/2-1][x];
    if(c===m.floor||c===m.wall)break;
    a.push(c);
  }
  return a.length;
}
export function observe(m,g){
  const a=[],loc=[],tones=[];
  let focus;
  for(const [i,t] of m.tools.entries()){
    const p=t.rail.find(j=>ink(g,center(m,grip(m,t,j)))===t.tag);
    if(p===undefined)return;
    a.push(p,layer(m,g,t,p));
    const [x,y]=grip(m,t,p);
    if(t.free&&g[y+1][x+1]===m.glow){
      if(focus!==undefined)return;
      focus=i;
    }
  }
  if(focus===undefined)return;
  const cubes=[];
  for(let q=0;q<m.w*m.h;q++){
    const [x,y]=point(m,q),v=g[y+1][x+1];
    if(v===m.wall||v===m.floor)continue;
    cubes.push([v,q]);
  }
  cubes.sort(([u,i],[v,j])=>u-v||i-j);
  for(const [v,q] of cubes){loc.push(q);tones.push(v)}
  if(m.tones&&tones.join()!==m.tones.join())return;
  const highlighted=m.goals.map(t=>t.icons.map(([x,y])=>g[y+m.n/2][x+m.n/2]===m.glow));
  return {s:{a,loc,focus},tones,highlighted};
}
function read({basis,axes,point:map,local:g}){
  const split=g.findLastIndex(r=>r.every(c=>c===r[0])&&r[0]!==g[0][0]&&r[0]!==g.at(-1)[0]);
  if(split<=g.length/2||split+4>=g.length)return;
  const floor=g.at(-1)[0],wall=g[0][0];
  if(floor===wall)return;
  const rows=g.slice(0,split);
  const wide=r=>r.filter(c=>c===floor).length>r.length/4;
  const top=rows.findIndex(wide),base=rows.findLastIndex(wide)+1;
  if(top<=0)return;
  const band=rows.slice(top,base);
  const left=Math.min(...band.map(r=>r.indexOf(floor)).filter(i=>i>0));
  const end=Math.max(...band.map(r=>r.lastIndexOf(floor)))+1;
  const cs=components(g);
  const handle=cs.find(t=>t.w===t.h&&t.w>=4&&t.w%2===0&&t.x+t.w===left&&
    t.y>=top&&t.y<base&&t.ink!==floor&&t.ink!==wall&&g[t.cy][t.cx]===t.ink);
  if(!handle)return;
  const n=handle.w,w=(end-left)/n,h=(base-top)/n;
  if(top<n||w<2||h<2||!Number.isInteger(w)||!Number.isInteger(h))return;
  const tools=[],goals=[],walls=new Set();
  const m={basis,axes,point:map,top,left,w,h,n,split,floor,wall,tools,goals,walls};
  for(let q=0;q<w*h;q++)if(ink(g,point(m,q))===wall)walls.add(q);
  const tool=(v,tag,p,free)=>{
    const rail=free?range(v?w:h).filter(i=>ink(g,center(m,grip(m,{v},i)))!==wall):[p];
    return {v,tag,free,rail};
  };
  tools.push(tool(false,handle.ink,0,true));
  for(let j=0;j<w;j++){
    const [x,y]=grip(m,{v:true},j),tag=g[y+n/2][x+n/2];
    if(tag===wall||tag===floor||g[y+n-1][x+n/2]===wall)continue;
    tools.push(tool(true,tag,j,g[y][x]===tag));
  }
  if(new Set(tools.map(t=>t.tag)).size!==tools.length)return;
  const rings=tools.filter(t=>t.free).flatMap(t=>t.rail.flatMap(j=>{
    const root=grip(m,t,j),[x,y]=root;
    if(ink(g,center(m,root))!==t.tag)return [];
    const c=g[y+1][x+1];
    return c===floor||c===wall||c===t.tag?[]:[c];
  }));
  if(rings.length!==1)return;
  const glow=m.glow=rings[0];
  const refs=cs.filter(c=>c.y>split&&c.w===n&&c.h===n&&c.ink!==floor);
  for(const r of refs){
    const k=tools.findIndex(t=>t.tag===g[r.cy][r.cx]);
    if(k<0)return;
    const want=[],icons=[];
    for(let x=r.x+n;x+n<=g[0].length;x+=n){
      const v=g[r.y+1][x+1];
      if(v===floor||v===wall||v===glow)break;
      want.push(v);icons.push([x,r.y]);
    }
    if(!want.length)return;
    goals.push({k,want,icons});
  }
  if(!goals.length||new Set(goals.map(t=>t.k)).size!==goals.length)return;
  const seen=observe(m,g);
  if(!seen||!goals.every(t=>t.want.every(c=>seen.tones.includes(c))))return;
  const {s,tones}=seen;
  return {...m,s,tones,initial:g};
}
export function rackField(rows){
  for(const v of orientations(rows)){
    const m=read(v);
    if(m)return m;
  }
}
