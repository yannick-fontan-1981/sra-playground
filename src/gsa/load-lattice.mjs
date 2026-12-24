import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';

const most=a=>{
  const h=new Map();
  for(const v of a)h.set(v,(h.get(v)??0)+1);
  return [...h].sort((a,b)=>b[1]-a[1])[0]?.[0];
};
export const ascending=(p,q)=>p-q;
export function components(m,cells){
  const unseen=new Set(cells),groups=[];
  while(unseen.size){
    const p=unseen.values().next().value,part=new Set([p]);
    for(const t of part){
      unseen.delete(t);
      for(const d of m.delta)if(unseen.has(t+d))part.add(t+d);
    }
    groups.push([...part].sort(ascending));
  }
  return groups;
}
// Obtain the lattice from repeated pinholes, independently of which
// contiguous pieces eventually travel as one. A cell covered by an
// article is not reinterpreted as a new surface.
export function depot(rows){
  const parts=geometricComponents(rows);
  const units=parts.filter(({area,bbox:[x,y,u,v]})=>u-x>=2&&(u-x)%2===0&&
    u-x===v-y&&area===(1+v-y)**2-1);
  if(units.length<2)return;
  const n=most(units.map(t=>1+t.bbox[2]-t.bbox[0])),r=n>>1;
  for(const {basis,axes,local:grid} of orientations(rows)){
    const shapes=geometricComponents(grid);
    const compact=shapes.filter(t=>t.area===n*n-1&&1+t.bbox[2]-t.bbox[0]===n&&
      1+t.bbox[3]-t.bbox[1]===n);
    const ribbon=shapes.filter(t=>t.rectangular&&t.bbox[1]>grid.length-n&&
      t.bbox[2]-t.bbox[0]===n-3&&t.bbox[3]-t.bbox[1]<n-3);
    const pilots=compact.filter(t=>ribbon.some(mark=>mark.color===t.color));
    if(pilots.length!==1)continue;
    const actor=pilots[0].color,[left,top]=pilots[0].bbox,hole=grid[top+r][left+r];
    const zero=[left%n,top%n],w=1+Math.floor((grid[0].length-zero[0])/n);
    const bottom=Math.min(...ribbon.map(t=>t.bbox[1]));
    const m={n,w,zero,axes,basis,actor,hole,delta:[-w,w,-1,1],
      walk:new Set(),location:new Map(),supports:new Map(),inkAt:new Map(),material:new Map()};
    let p;
    for(let y=zero[1];y+n<=bottom;y+=n)for(let x=zero[0];x+n<=grid[0].length;x+=n){
      const q=((y-zero[1])/n)*w+(x-zero[0])/n;
      const outer=grid[y][x],inside=grid[y+r][x+r];
      if(outer===inside)continue;
      m.walk.add(q);
      m.location.set(q,[x,y]);
      if(inside===hole){
        if(outer===actor)p=q;
        else{
          if(!m.material.has(outer))m.material.set(outer,[]);
          m.material.get(outer).push(q);
        }
      }else if(grid[y+r][x+r-1]===inside&&grid[y+r-1][x+r]===inside){
        if(!m.supports.has(inside))m.supports.set(inside,[]);
        m.supports.get(inside).push(q);
        m.inkAt.set(q,inside);
      }
    }
    if(p==null||!m.material.size||m.supports.size<=m.material.size||m.material.size>5)continue;
    const cargo=[];
    for(const [ink,cells] of m.material)for(const locations of components(m,cells))
      cargo.push({ink,cells:locations,fixed:false});
    if(!cargo.length||cargo.length>10)continue;
    return {...m,state:{p,cargo,held:-1}};
  }
}

export function weigh(m,rows){
  const grid=orientations(rows,m.basis).next().value.local;
  const articles=new Map(),r=Math.floor(m.n/2);
  let p;
  for(const [q,[x,y]] of m.location){
    if(grid[y+r][x+r]!==m.hole)continue;
    const ink=grid[y][x];
    if(ink===m.actor)p=q;
    else articles.set(q,ink);
  }
  if(p==null||articles.size!==[...m.material.values()].flat().length)return;
  return {p,articles};
}
