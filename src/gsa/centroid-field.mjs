import {orientations} from './visual-axes.mjs';
import {components} from './terrain-panel.mjs';

const offsets=(r,f)=>{
  const out=[];
  for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(f(Math.abs(x)+Math.abs(y),x,y))out.push([x,y]);
  return out;
};
export const terminal=offsets(2,n=>n>0&&n<=2);
export const body=offsets(2,n=>n<=3);
const quadrants=[[-1,-1],[1,-1],[-1,1],[1,1]];
export const colourAt=(g,[x,y])=>quadrants.map(([u,v])=>g[y+v][x+u]);
const equals=(a,b)=>a[0]===b[0]&&a[1]===b[1];
export const average=points=>[0,1].map(i=>Math.floor(points.reduce((n,p)=>n+p[i],0)/points.length));
export function anchors(g,tones){
  const out=[];
  for(let y=2;y<g.length-2;y++)for(let x=2;x<g[0].length-2;x++){
    const ink=g[y-2][x];
    if(g[y][x]===ink||tones&&!tones.includes(ink))continue;
    if(terminal.every(([i,j])=>g[y+j][x+i]===ink)&&
       !body.every(([i,j])=>!i&&!j||g[y+j][x+i]===ink))out.push({p:[x,y],ink,tag:g[y][x]});
  }
  return out;
}
// Combine four separated runs. Each run and its position, not a bag
// of colours, supplies one part of the requested identity.
function requests(g,floor){
  const out=[];
  for(let y=3;y<g.length-3;y++)for(let x=3;x<g[0].length-3;x++){
    if(g[y][x]!==floor)continue;
    const mask=quadrants.map(([u,v])=>g[y+v*2][x+u*2]);
    if(mask.includes(floor))continue;
    if(!quadrants.every(([u,v],k)=>g[y+v*3][x+u]===mask[k]&&g[y+v][x+u*3]===mask[k]))continue;
    if(!terminal.every(([u,v])=>g[y+v][x+u]===floor))continue;
    out.push({p:[x,y],mask});
  }
  return out;
}
function partition(nodes,discs){
  const groups=[];
  const candidates=[];
  for(let bits=1;bits<1<<nodes.length;bits++){
    const ports=nodes.flatMap((t,i)=>bits&(1<<i)?[i]:[]);
    if(ports.length<2||new Set(ports.map(i=>nodes[i].tag)).size!==1)continue;
    const p=average(ports.map(i=>nodes[i].p));
    const symbol=discs.find(t=>equals(t.p,p));
    if(symbol)candidates.push({...symbol,ports,bits});
  }
  const end=(1<<nodes.length)-1;
  function visit(used,taken){
    if(groups.length>1)return;
    if(used===end){groups.push(taken);return}
    const first=(end^used)&-(end^used);
    for(const k of candidates)if((k.bits&first)&&!(k.bits&used)&&!taken.some(t=>equals(k.p,t.p)))
      visit(used|k.bits,[...taken,k]);
  }
  visit(0,[]);
  if(groups.length===1)return groups[0];
}
function parse({local:g,point,basis},prior){
  const white=g[0][0];
  if(!g.every(row=>row[0]===white))return;
  const w=g[0].length,h=g.length;
  const cs=components(g).sort((a,b)=>b.area-a.area);
  const floor=cs[0].ink;
  if(floor===white||prior.floor!=null&&floor!==prior.floor)return;
  const targets=requests(g,floor);
  if(!targets.length)return;
  const nodes=anchors(g),focus=nodes.findIndex(t=>t.ink===white);
  if(nodes.length<2||nodes.length>12||focus<0||nodes.filter(t=>t.ink===white).length!==1)return;
  const dark=nodes.find(t=>t.ink!==white).ink;
  if(nodes.some(t=>t.ink!==white&&t.ink!==dark))return;
  const wall=prior.wall??cs.find(t=>t.ink!==floor&&t.ink!==white&&t.area>body.length&&
    (t.y===0||t.x+t.w===w||t.y+t.h===h))?.ink;
  if(wall==null)return;
  const solids=new Set(cs.filter(t=>t.area>body.length*2&&t.ink!==white&&t.ink!==floor).map(t=>t.ink));
  const occupied=new Set([floor,wall,dark,...solids]);
  const discs=[];
  for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
    if(occupied.has(g[y][x]))continue;
    const p=[x,y];
    if(body.some(([u,v])=>occupied.has(g[y+v][x+u])))continue;
    discs.push({p,mask:colourAt(g,p)});
  }
  const groups=partition(nodes,discs);
  if(!groups?.length||groups.length>targets.length)return;
  const paints=discs.filter(d=>!groups.some(t=>equals(t.p,d.p)));
  if(paints.some(t=>!t.mask.includes(white)||t.mask.every(x=>x===white)))return;
  const loc=nodes.map(t=>t.p);
  const m={w,h,point,basis,white,dark,floor,wall,solids,nodes,groups,targets,paints,
    initial:g,s:{loc,focus,masks:groups.map(t=>t.mask)}};
  return m;
}
export function centroidField(rows,prior={}){
  for(const v of orientations(rows,prior.basis)){
    const m=parse(v,prior);
    if(m)return m;
  }
}
export const centreOf=(s,k)=>average(k.ports.map(i=>s.loc[i]));
export const equalPoint=equals;
