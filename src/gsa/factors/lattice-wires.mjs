// Look for the intersections of two families of equally sampled lines.
// A mark on an edge need not be a lattice vertex. Estimate the pitch
// again at the intersections, then test the negative space of each cell.
import {key,at,gcd} from './scene.mjs';
import {indexLattice,repeatedSteps} from './lattice.mjs';

function next(points,present,v){
  const distances=[];
  for(const p of points){
    for(let d=1;d<=points.length;d++){
      if(present.has(key(at(p,v,d)))){distances.push(d);break}
    }
  }
  if(distances.length<2)return;
  const min=Math.min(...distances);
  if(min<2||distances.filter(t=>t===min).length<2)return;
  return min;
}
export function wireLattices(points){
  if(points.length<9||points.length>512)return [];
  const present=new Set(points.map(key));
  const has=p=>present.has(key(p));
  // The most frequent difference can span several edge samples.
  // Keep a shorter period when the observations actually contain it.
  const candidates=new Map();
  for(const {step}of repeatedSteps(points)){
    const d=gcd(Math.abs(step[0]),Math.abs(step[1]));
    for(let factor=1;factor<=d;factor++){
      if(d%factor)continue;
      const reduced=step.map(x=>x/factor);
      if(factor===1||points.some(p=>has(at(p,reduced))&&has(at(p,reduced,-1))))
        candidates.set(key(reduced),{step:reduced});
    }
  }
  const common=[...candidates.values()];
  const out=[];
  for(const [j,{step:a}]of common.entries()){
    const cross=points.filter(p=>has(at(p,a))&&has(at(p,a,-1)));
    if(cross.length<4)continue;
    for(const {step:b}of common.slice(j+1)){
      if(a[0]*b[1]===a[1]*b[0])continue;
      const vertices=cross.filter(p=>has(at(p,b))&&has(at(p,b,-1)));
      if(vertices.length<4)continue;
      const where=new Set(vertices.map(key));
      const u=next(vertices,where,a),v=next(vertices,where,b);
      if(!u||!v)continue;
      const A=a.map(x=>x*u),B=b.map(x=>x*v);
      const l=indexLattice(vertices,A,B);
      if(!l)continue;
      const roots=new Map();
      for(const p of vertices)for(const q of [p,at(p,A,-1),at(p,B,-1),at(at(p,A,-1),B,-1)])
        roots.set(key(q),q);
      const cells=[];
      for(const p of roots.values()){
        let complete=true;
        for(let i=0;i<=u&&complete;i++)for(let j=0;j<=v;j++){
          const edge=i===0||i===u||j===0||j===v;
          if(has(at(at(p,a,i),b,j))!==edge){complete=false;break}
        }
        if(complete)cells.push(at(at(p,A,.5),B,.5));
      }
      if(cells.length>=2)out.push({space:l,vertices,cells,spacings:[a,b]});
    }
  }
  return out.sort((a,b)=>b.cells.length-a.cells.length||b.vertices.length-a.vertices.length);
}