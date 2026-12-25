// Inventory cut once, colors read often. Contact across a common color
// should not collapse two geometrically distinct obligations.
import {measure,components} from '../logos-engine/v6-topological-recolor-geometry.ts';
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';

export const centre=t=>{
  const [x,y,u,v]=t.bbox;
  return t.cells.find(([i,j])=>i===(x+u>>1)&&j===(y+v>>1))??t.cells[0];
};
function emphasis(g,t){
  const [x,y,u,v]=t.bbox,colors=new Set();
  for(let j=y-1;j<=v+1;j++)for(let i=x-1;i<=u+1;i++)
    if(i<x||i>u||j<y||j>v)colors.add(g[j]?.[i]);
  if(colors.size===1)return [...colors][0];
}
export function pigmentState(m,g){
  const borders=m.wells.map(t=>emphasis(g,t));
  const active=m.wells.filter((_,i)=>borders[i]!=null&&borders.indexOf(borders[i])===borders.lastIndexOf(borders[i]));
  const values=[];
  for(const t of m.regions){
    const [x,y]=t.cells[0],v=g[y]?.[x];
    if(v==null||t.cells.some(([i,j])=>g[j]?.[i]!==v))return;
    values.push(v);
  }
  if(active.length===1)return {values,ink:active[0].value};
}
function concealed(g,t,legend){
  if(t.relation_kind!=='shell'||!t.example||!t.pocket_count)return false;
  const [x,y,u,v]=t.example;
  // If the proposed boundary merges with the outside on every side,
  // record the completion as a hypothesis, not a visible contour.
  if(t.target!==g[legend[1]][legend[0]])return false;
  return range(v-y+1).every(j=>g[y+j][x-1]===t.target&&g[y+j][u+1]===t.target)&&
    range(u-x+1).every(i=>g[y-1]?.[x+i]===t.target&&g[v+1]?.[x+i]===t.target);
}
function possible(g){
  // Cheap necessary conditions before attempting component topology.
  const w=g[0].length;
  const samples=r=>{
    const widths=new Map();
    for(let x=0;x<w;){
      const v=r[x],start=x++;
      while(x<w&&r[x]===v)x++;
      const n=x-start;
      if(n<2||n>=w/3)continue;
      if(!widths.has(n))widths.set(n,new Set());
      widths.get(n).add(v);
      if(widths.get(n).size>=3)return true;
    }
    return false;
  };
  return g.some((r,i)=>{
    if(i<=1||i>=g.length-2||!r.every(t=>t===r[0]))return false;
    for(const [field,bar] of [[g.slice(0,i),g.slice(i+1)],[g.slice(i+1),g.slice(0,i)]]){
      if(field.length<6||bar.length<3||!bar.some(samples))continue;
      for(let x=3;x<w-3;x++)if(field.every(t=>t[x]===r[0])&&
        field.some(t=>t[x-1]!==r[0])&&field.some(t=>t[x+1]!==r[0]))return true;
    }
    return false;
  });
}
export function pigmentGraph(rows,ref='opening'){
  for(const {local:g,basis,point} of orientations(rows)){
    if(basis.reverseX||basis.reverseY)continue;
    if(!possible(g))continue;
    const scene=measure(g,{observation_ref:ref},[],{examples:true});
    if(!scene||!scene.bodies.length||!scene.wells.some(t=>t.value===scene.active))continue;
    const {field,legend,wells,mapping}=scene;
    const index=g.map(r=>r.map(()=>-1));
    const regions=components(g,field).map((t,i)=>{
      for(const [x,y] of t.cells)index[y][x]=i;
      const evidence=scene.bodies.find(q=>q.cells[0][0]===t.cells[0][0]&&q.cells[0][1]===t.cells[0][1]);
      return {...t,need:evidence?.target??t.value,kind:evidence?.relation_kind??'preserve',
        holes:evidence?.pocket_count??null,concealed:evidence?concealed(g,evidence,legend):false};
    });
    if(regions.length>64||regions.some(t=>t.value!==t.need&&!wells.some(w=>w.value===t.need)))continue;
    for(const [i,t] of regions.entries()){
      const neighbors=new Set();
      for(const [x,y] of t.cells)for(const j of [index[y][x-1],index[y][x+1],index[y-1]?.[x],index[y+1]?.[x]])
        if(j>=0&&j!==i)neighbors.add(j);
      t.neighbors=[...neighbors].sort((a,b)=>a-b);
    }
    const m={basis,point,field,legend,index,wells,mapping,regions,need:regions.map(t=>t.need)};
    m.s=pigmentState(m,g);
    if(m.s)return m;
  }
}
export const scopes=['connected','restricted','filtered'];
export function affected(m,values,seed,rule){
  const reached=new Set([seed]);
  for(const i of reached)for(const j of m.regions[i].neighbors)
    if(values[j]===values[seed]&&(rule!=='restricted'||m.need[seed]===m.need[j]))reached.add(j);
  return [...reached].filter(j=>rule!=='filtered'||m.need[j]===m.need[seed]).sort((a,b)=>a-b);
}
export function applyInk(m,s,op,rule='filtered'){
  if(op.select!=null)return {ink:op.select,values:s.values};
  const values=s.values.slice();
  for(const j of affected(m,values,op.seed,rule))values[j]=s.ink;
  return {values,ink:s.ink};
}
export const changed=(s,z)=>s.values.flatMap((v,i)=>v===z.values[i]?[]:[i]);
export const solved=(m,z)=>z.values.every((v,i)=>m.need[i]===v);
