// A board is a finite set of possible addresses. Its carrier may be
// drawn as a wire mesh, a set of markings, or one phase of a tiling.
// Observing an address does not yet specify its role or legal moves.
import {key,at,vector} from './scene.mjs';
import {indexLattice} from './lattice.mjs';
import {wireLattices} from './lattice-wires.mjs';
import {phases} from './lattice-phases.mjs';
import {follow,closed} from './directed-access.mjs';

const inverse=v=>v.map(x=>-x||0);
export function chart(points,basis){
  const m=indexLattice(points,...basis);
  if(!m)return;
  const origin=m.locate(m.origin),axes=basis.flatMap(v=>[v,inverse(v)]);
  const neighbours=axes.map(v=>m.locate(at(m.origin,v)));
  function difference(from,to){
    const a=m.locate(from),b=m.locate(to);
    if(!a||!b)return;
    return vector(a,b);
  }
  function ray(site,d){
    const list=[];
    if((!d[0]&&!d[1])||!m.has(site))return list;
    follow(site,d,m.sites.size,(p,v)=>at(p,v),p=>m.has(p)?undefined:closed,p=>list.push(p));
    return list;
  }
  return {...m,base:origin,axes,neighbours,difference,ray};
}

// Separate the spacing of strokes from the frequency of intersections.
// Extend the support only as far as connected evidence, stopping at a
// disconnected fragment. Implied cells keep a lower evidence status.
export function wireChart(points,mesh){
  const {space,spacings,vertices,cells}=mesh;
  const samples=new Set(points.map(key));
  const steps=spacings.flatMap(v=>[v,inverse(v)]);
  const connected=new Map(vertices.map(p=>[key(p),p]));
  for(const p of connected.values())for(const d of steps){
    const q=at(p,d),id=key(q);
    if(samples.has(id)&&!connected.has(id))connected.set(id,q);
  }
  const joints=[...connected.values()].map(space.locate).filter(Boolean);
  const bounds=[0,1].map(k=>[Math.min(...joints.map(p=>p[k])),Math.max(...joints.map(p=>p[k]))]);
  const [[l,r],[t,b]]=bounds;
  const count=(r-l)*(b-t);
  if(!count||count>4*joints.length)return;
  const intact=new Set(cells.map(key)),marks=new Set(joints.map(key));
  const field=[];
  for(let i=l;i<r;i++)for(let j=t;j<b;j++){
    const p=space.project([i+.5,j+.5]);
    if(!p.every(Number.isSafeInteger))return;
    const corners=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]].filter(q=>marks.has(key(q))).length;
    field.push({p,corners,intact:intact.has(key(p))});
  }
  const map=chart(field.map(t=>t.p),space.basis);
  if(!map||cells.some(p=>!map.locate(p)||!map.has(map.locate(p))))return;
  return {map,field,spacings,bounds,joints:joints.length,observed:cells.length};
}
export function* wireBoards(s){
  for(const population of s.kinds.values()){
    if(population.length<9)continue;
    const points=population.map(t=>t.p);
    for(const mesh of wireLattices(points)){
      const board=wireChart(points,mesh);
      if(!board||board.field.some(t=>!s.label(t.p)))continue;
      yield {...board,ink:population[0].color};
    }
  }
}
export function* interleavedBoards(s){
  for(const h of phases(s,{symmetric:true})){
    const a=chart(h.points,h.basis),b=chart(h.second,h.basis);
    if(!a||!b)continue;
    const left=a.difference(a.origin,b.origin);
    if(left)continue;
    yield {pitch:h.pitch,phases:[a,b]};
  }
}