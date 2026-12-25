// Configuration space uses the actual footprint, not its bounding box.
// Out-of-domain simultaneous impacts are not extrapolated.
import {dirs} from './fitted-bodies.mjs';

export function compile(m){
  const n=m.tiles.length;
  for(const a of m.parts){
    const domain=a.space=new Uint8Array(n);
    for(let p=0;p<n;p++)if(m.tiles[p]&&a.mask.every(u=>m.tiles[p+u]))
      domain[p]=a.mask.some(u=>m.tiles[p+u]===2)?2:1;
    a.zone=new Uint16Array(n);
    let z=0;
    for(let p=0;p<n;p++)if(domain[p]===1&&!a.zone[p]){
      a.zone[p]=++z;
      const todo=[p];
      for(const u of todo)for(const d of dirs){
        const q=u+m.delta[d];
        if(domain[q]!==1||a.zone[q])continue;
        a.zone[q]=z;todo.push(q);
      }
    }
    // Two masks intersect exactly for these relative origins.
    a.contact=m.parts.map(b=>{
      const both=new Set(a.mask.flatMap(i=>b.mask.map(j=>j-i)));
      const table=new Uint8Array(2*n);
      for(const q of both)table[n+q]=1;
      const faces=m.delta.map(v=>[...both].map(q=>q-v).filter(q=>!both.has(q)));
      return {table,faces};
    });
  }
  return m;
}

export const overlaps=(m,i,p,j,q)=>m.parts[i].contact[j].table[m.tiles.length+p-q]===1;
export function hit(m,s,i,q,except=-1){
  let found=-1;
  for(let j=0;j<s.p.length;j++)if(j!==i&&j!==except&&overlaps(m,i,q,j,s.p[j])){
    if(found>=0)return -2;
    found=j;
  }
  return found;
}
export const complete=(m,s)=>m.drivers.every(i=>m.parts[i].goals.includes(s.p[i]))&&
  m.loads.every(i=>m.parts[i].goals.includes(s.p[i]));
export function project(m,s,i,d,k=m.reach,except=-1){
  const a=m.parts[i],v=m.delta[d];
  let q=s.p[i],n=0;
  if(!k)return;
  while(n<k||a.space[q]===2){
    if(!a.space[q+v])break;
    if(hit(m,s,i,q+v,except)!==-1)return;
    q+=v;n++;
  }
  if(a.space[q]===1)return q;
}
// A contact on the final unit of a flight can carry one further body
// for that unit. Earlier, blocked or multiple impacts remain unresolved.
function terminalImpact(m,s,j,d){
  if(!m.reach)return;
  const v=m.delta[d];
  let q=s.p[j];
  for(let n=1;n<m.reach;n++){
    q+=v;
    if(!m.parts[j].space[q]||hit(m,s,j,q)!==-1)return;
  }
  q+=v;
  if(m.parts[j].space[q]!==1)return;
  const r=hit(m,s,j,q);
  if(r<0||r===s.focus)return;
  const u=s.p[r]+v;
  if(m.parts[r].space[u]!==1||hit(m,s,r,u,j)!==-1||overlaps(m,j,q,r,u))return;
  return {to:q,r,u};
}
export function voluntary(m,s,d){
  const i=s.focus,a=m.parts[i],q=s.p[i]+m.delta[d];
  const j=hit(m,s,i,q);
  if(j===-2)return;
  const t={p:s.p.slice(),focus:i,time:(s.time+1)%m.cycle};
  if(j<0){
    if(a.space[q]===1)t.p[i]=q;
    return {s:t,manual:t.p[i]===q?'stride':'wait',loaded:-1};
  }
  const to=project(m,s,j,d);
  if(to==null){
    const a=terminalImpact(m,s,j,d);
    if(!a)return;
    t.p[j]=a.to;t.p[a.r]=a.u;
    return {s:t,manual:'transmit',loaded:j,secondary:a.r};
  }
  t.p[j]=to;
  return {s:t,manual:'transmit',loaded:j};
}
// A stroke displaces the first body encountered by the unconsumed
// extension. A separating material may carry it farther after retraction.
export function stroke(m,s,i){
  const a=m.parts[i],v=m.delta[a.d];
  if(!v||!m.stroke)return;
  for(let n=1;n<=m.stroke;n++){
    const q=s.p[i]+n*v;
    if(!a.space[q])break;
    const j=hit(m,s,i,q);
    if(j===-2)return;
    if(j<0)continue;
    const to=project(m,s,j,a.d,m.stroke-n+1,i);
    if(to==null)return;
    return {i,j,to};
  }
  return {i,j:-1};
}
export function evolve(m,s,d){
  if(d>=5){
    const focus=d-5;
    if(!m.drivers.includes(focus))return;
    return {s:{p:s.p.slice(),focus,time:s.time},manual:'focus',loaded:-1,automatic:[]};
  }
  const z=voluntary(m,s,d);
  if(!z)return;
  const t=z.s;
  z.automatic=[];
  for(const i of m.pumps){
    const a=m.parts[i];
    if((t.time+a.tick)%a.period)continue;
    const h=stroke(m,t,i);
    if(!h||z.automatic.some(e=>e.j>=0&&(e.j===h.j||e.j===i||e.i===h.j)))return;
    if(h.j>=0)t.p[h.j]=h.to;
    z.automatic.push(h);
  }
  return z;
}
export const pulses=(m,s)=>m.pumps.map(i=>{
  const a=m.parts[i];
  return (a.tick+s.time)%a.period;
});
export function signature(m,s){
  let r=s.time*m.parts.length+s.focus;
  for(const p of s.p)r=r*m.tiles.length+p;
  return Number.isSafeInteger(r)?r:[s.time,s.focus,...s.p].join('/');
}
