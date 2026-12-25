// A regular outer wall supplies the period. Register individual occurrences
// by their locus; neither paint nor the inset glyph is a persistent name.
import {range} from './law-program.mjs';
const same=a=>a.every(t=>t===a[0]);
const bag=a=>a.slice().sort().join('|');
function square(r,x,y,q){
  const rim=[],inside=[],pixels=[];
  for(let j=0;j<q;j++)for(let i=0;i<q;i++){
    const v=r[y+j][x+i];pixels.push(v);
    const d=!j?1:j===q-1?2:!i?3:i===q-1?4:0;
    if(d)rim.push([v,d]);else inside.push(v);
  }
  const frame=rim[0][0],spots=rim.filter(([v])=>v!==frame);
  return {rim,frame,spots,inside,pattern:inside.join(),stamp:pixels.join()};
}
export function tile(g,r,i){
  return square(r,g.x+(i%g.w)*g.q,g.y+Math.floor(i/g.w)*g.q,g.q);
}
export function neighbor(g,i,d){return i+[0,-g.w,g.w,-1,1][d]}
export function arrangement(g,r){
  const marks=g.ends.map(i=>tile(g,r,i));
  if(marks.some(t=>t.spots.length!==1||t.spots[0][0]!==g.pointer))return;
  const motifs=marks.map(t=>t.pattern),sides=marks.map(t=>t.spots[0][1]);
  const peer=motifs.map((s,i)=>{
    const others=range(motifs.length).filter(j=>j!==i&&motifs[j]===s);
    return others.length===1?others[0]:-1;
  });
  const name=motifs.join('|')+'/'+sides.join();
  return {motifs,sides,peer,name,active:g.badge?r[g.badge[1]][g.badge[0]]!==g.off:true};
}
export function lamps(g,r){
  const lights=g.slots.map(([x,y])=>square(r,x,y,g.q));
  if(lights.some(t=>t.spots.length))return;
  const on=lights.filter(t=>t.frame!==g.dim);
  return {lit:bag(on.map(t=>t.pattern)),count:on.length,all:bag(lights.map(t=>t.pattern))};
}
export function litMotifs(a,seen){return bag(a.motifs.filter((_,i)=>seen&(1<<i)))}
export function locateBody(g,r){
  const candidates=[];
  for(const i of g.walk){
    const t=tile(g,r,i);
    if(t.pattern!==g.core)continue;
    const points=t.rim.filter(([v])=>v===g.pointer);
    if(points.length===1)candidates.push({at:i,facing:points[0][1]});
  }
  if(candidates.length===1)return candidates[0];
}
function legend(g,r,network){
  const {q}=g;
  for(let y=g.y+g.h*q;y+q<=r.length;y++){
    const slots=[];
    for(let x=1;x+q<r[0].length;x++){
      const ink=r[y][x];
      if(r[y][x-1]===ink||r[y-1][x]===ink||r[y][x+q]===ink)continue;
      const t=square(r,x,y,q);
      if(!t.spots.length&&network.motifs.includes(t.pattern))slots.push([x,y]);
    }
    if(slots.length!==g.ends.length)continue;
    const dim=r[y][slots[0][0]];
    if(slots.some(([x])=>r[y][x]!==dim))continue;
    if(bag(network.motifs)!==lamps({...g,slots,dim},r)?.all)continue;
    const badge=[];
    if(g.switches.length){
      for(let j=y;j<y+q;j++)for(let x=0;x<r[0].length;x++)if(r[j][x]===g.off)badge.push([x,j]);
      if(badge.length<=q)return;
    }
    return {slots,dim,badge:badge[0]};
  }
}
function assemble(r,bounds){
  const {w,h}=bounds,ids=range(w*h),a=ids.map(i=>tile(bounds,r,i));
  const wall=a[0].stamp;
  if(a[0].spots.length||!same(a[0].inside)||a[0].frame===a[0].inside[0]||
     ids.some(i=>(i<w||i>=w*(h-1)||i%w===0||i%w===w-1)&&a[i].stamp!==wall))return;
  const groups=Object.groupBy(ids.filter(i=>a[i].stamp!==wall),i=>a[i].stamp);
  const [walk]=Object.values(groups).sort((u,v)=>v.length-u.length);
  if(!walk||walk.length<2*w||!same(a[walk[0]].inside)||!a[walk[0]].spots.length)return;
  const rest=ids.filter(i=>a[i].stamp!==wall&&!walk.includes(i));
  const excess=i=>a[i].rim.filter(([v],j)=>v!==a[walk[0]].rim[j][0]);
  const bodies=rest.filter(i=>same(a[i].inside)&&excess(i).length===1);
  if(bodies.length!==1)return;
  const [start]=bodies,core=a[start].pattern,[pointer,facing]=excess(start)[0];
  const ends=rest.filter(i=>i!==start&&a[i].spots.length===1&&a[i].spots[0][0]===pointer);
  if(ends.length<2||ends.length>16||ends.length%2)return;
  const unmoving=rest.filter(i=>!a[i].spots.length);
  const targets=unmoving.filter(i=>same(a[i].inside));
  if(targets.length!==1||unmoving.length+ends.length+1!==rest.length)return;
  const [goal]=targets,switches=unmoving.filter(i=>i!==goal);
  if(!same(switches.map(i=>a[i].stamp)))return;
  const g={...bounds,walk:new Set([...walk,start,...switches,goal]),switches,goal,ends,
    pointer,core,start,facing,off:a[switches[0]]?.frame,closed:a[goal].stamp,ground:a[walk[0]].stamp};
  const fresh=arrangement(g,r);
  if(!fresh||!fresh.peer.some(j=>j>=0))return;
  const band=legend(g,r,fresh);
  if(!band)return;
  Object.assign(g,band);
  g.initial=arrangement(g,r);
  return g;
}
export function readInscribed(r){
  const h=r.length,w=r[0].length;
  for(let y=0;y<h/2;y++)for(let x=0;x<w;){
    const v=r[y][x];let u=x+1;
    while(u<w&&r[y][u]===v)u++;
    if(u-x>=w/2&&(!y||r[y-1][x]!==v)){
      let bottom=y+1;
      while(bottom<h&&r[bottom][x]===v&&r[bottom][u-1]===v)bottom++;
      for(let q=3;q*5<=Math.min(u-x,bottom-y);q++){
        if((u-x)%q||(bottom-y)%q)continue;
        const g=assemble(r,{q,x,y,w:(u-x)/q,h:(bottom-y)/q});
        if(g)return g;
      }
    }
    x=u;
  }
}
