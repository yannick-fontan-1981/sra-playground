// A mark carried by one site and an unfilled enclosure suggest a
// moving focus and a possible destination. The status of all other
// places is open. Geometry and availability of an interaction have
// separate witnesses.
import {scan,by,mode,unit,contains} from './scene.mjs';
import {meshes} from './mesh.mjs';
import {bearing} from './itinerary.mjs';
import {blocked} from './visits.mjs';

export const surfaceBounds=Object.freeze({cells:144,frames:6,proposals:12,expansions:6000});
export function enclosedCentre(lines,base){
  const h=lines.length,w=lines[0].length,mid=[Math.floor(w/2),Math.floor(h/2)];
  if(lines[mid[1]][mid[0]]!==base)return false;
  const seen=new Set([mid[1]*w+mid[0]]),q=[mid];
  for(const [x,y]of q){
    if(!x||!y||x===w-1||y===h-1)return false;
    for(const [u,v]of unit.slice(1)){
      const i=x+u,j=y+v;
      if(lines[j][i]!==base||seen.has(j*w+i))continue;
      seen.add(j*w+i);q.push([i,j]);
    }
  }
  return true;
}
export function pigments(rows,box){
  const a=new Map();
  for(let j=box[1];j<=box[3];j++)for(let i=box[0];i<=box[2];i++){
    const c=rows[j][i];a.set(c,(a.get(c)??0)+1);
  }
  return a;
}
export function roleChoices(s,g){
  const {cells}=g;
  if(cells.length>surfaceBounds.cells)return;
  const base=mode(cells.map(t=>t.colors[0]));
  const owners=by(cells.flatMap(t=>t.colors),x=>x);
  const destinations=cells.filter(t=>enclosedCentre(t.lines,base));
  if(!destinations.length)return;
  const carriers=[];
  for(const t of cells){
    if(destinations.includes(t)||s.rows[t.p[1]][t.p[0]]===base)continue;
    const marks=t.colors.filter(k=>owners.get(k).length===1&&k!==base);
    if(!marks.length)continue;
    const palette=pigments(s.rows,t.bbox);
    const weight=marks.reduce((n,k)=>n+palette.get(k),0);
    carriers.push({i:t.i,marks,weight});
  }
  if(!carriers.length)return;
  carriers.sort((a,b)=>b.weight-a.weight);
  if(carriers[1]?.weight===carriers[0].weight)return;
  const source=carriers[0];
  const cues=cells.map(t=>bearing(t.lines));
  return {base,source,goals:destinations.map(t=>t.i),cues,
    fit:g.fit*(owners.get(base).length+cues.filter(Boolean).length)/cells.length};
}
export function links(s,g,cues,base,menu){
  // Reuse the measured wall test and primitive direction reader. Any
  // subset of the places may have a local direction constraint.
  const click=menu.includes(6);
  return g.cells.map(t=>{
    const links=[];
    for(const [d,dir]of unit.entries()){
      if(!d||!click&&!menu.includes(d))continue;
      const mark=cues[t.i];
      if(mark&&(mark[0]!==dir[0]||mark[1]!==dir[1]))continue;
      for(let k=1,previous=t.i;;k++){
        const to=g.neighbor(t.i,dir,k);
        if(to==null||blocked(s,g,previous,dir,base))break;
        links.push({to,command:click?{d:6,p:g.cells[to].p}:{d}});
        if(!mark||!click)break;
        previous=to;
      }
    }
    return links;
  });
}
export function inferSurfaces(frame,menu,options={},scene){
  if(!menu.some(d=>d>=1&&d<=4||d===6))return [];
  const s=scene??scan(frame);
  const hypotheses=[];
  for(const g of meshes(s).slice(0,surfaceBounds.frames)){
    const r=roleChoices(s,g);
    if(!r)continue;
    const cues=options.noCues?g.cells.map(()=>undefined):r.cues;
    const edges=links(s,g,cues,r.base,menu);
    if(!edges[r.source.i].length)continue;
    hypotheses.push({g,roles:r,edges});
  }
  return hypotheses.sort((a,b)=>b.roles.fit-a.roles.fit);
}
export function inspectMove(before,after,from,to,marks){
  const was=pigments(before,from),now=pigments(after,from);
  const a=pigments(before,to),b=pigments(after,to);
  const rising=c=>(b.get(c)??0)>(a.get(c)??0);
  const moved=marks.filter(k=>rising(k)&&(was.get(k)??0)>(now.get(k)??0));
  // The same support can carry both a travelling marker and a mark
  // left at the old location. Newly deposited pigment is a hypothesis.
  const spread=[...b.keys()].filter(k=>rising(k)&&(now.get(k)??0)>0&&
    (now.get(k)??0)>=(was.get(k)??0));
  const retained=spread.filter(k=>marks.includes(k)||!was.has(k)&&!a.has(k));
  return {moved,retained};
}
export const siteAt=(g,point)=>point&&g.cells.find(c=>contains(c.bbox,point))?.i;
