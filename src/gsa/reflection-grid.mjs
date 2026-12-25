// Discover the cell pitch using tiles with a distinct centre. The long
// lines can carry a selection mark. An isolated mark is not an object.
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';
const mode=a=>{
  const f=new Map();
  for(const v of a)f.set(v,(f.get(v)??0)+1);
  return [...f].sort((a,b)=>b[1]-a[1])[0]?.[0];
};
export const vec=(m,q)=>[q%m.w,Math.floor(q/m.w)];
export const index=(m,x,y)=>x<0||x>=m.w||y<0||y>=m.h?-1:y*m.w+x;
export const ordered=a=>[...a].sort((i,j)=>i-j);
function decode(m,g){
  const tiles=[],d=Math.floor(m.pitch/2);
  for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++){
    const x=i*m.pitch,y=j*m.pitch,v=g[y][x];
    const core=g[y+d][x+d];
    for(let a=0;a<m.pitch;a++)for(let b=0;b<m.pitch;b++)
      if((a!==d||b!==d)&&g[y+a][x+b]!==v)return;
    tiles.push([v,core]);
  }
  return tiles;
}
function regions(m,mask){
  const rest=new Set(mask),parts=[];
  while(rest.size){
    const group=new Set([rest.values().next().value]);
    for(const p of group){
      rest.delete(p);
      const [x,y]=vec(m,p);
      for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++){
        const q=index(m,i,j);
        if(rest.has(q))group.add(q);
      }
    }
    parts.push(ordered(group));
  }
  return parts;
}
export function strokes(m,tiles){
  const source=[],echo=[],uncovered=[],axes=[],marks=[];
  for(const [q,[a,b]] of tiles.entries()){
    if(a===m.direct)source.push(q);
    else if(a===m.target)uncovered.push(q);
    else if(a===m.rule)axes.push(q);
    else if(a!==m.bg)echo.push(q);
    if(b===m.indicator)marks.push(q);
  }
  return {source,echo,uncovered,axes,marks};
}
export function identify(m,frame){
  const g=orientations(frame,m.basis).next().value.local;
  const t=decode(m,g);
  return t&&strokes(m,t);
}
function parse(m,tiles){
  m.bg=mode(tiles.map(t=>t[0]));
  const votes=tiles.filter(([v])=>v!==m.direct&&v!==m.target&&v!==m.bg).map(([v])=>v);
  const bands=[];
  for(const c of new Set(votes)){
    for(let axis=0;axis<2;axis++){
      const count=axis?m.h:m.w;
      for(let j=0;j<count;j++){
        const points=tiles.flatMap(([v],q)=>v===c&&vec(m,q)[axis]===j?[q]:[]);
        if(points.length>=(axis?m.w:m.h)/2)bands.push({axis,j,c,points});
      }
    }
  }
  if(!bands.length||bands.length>2||new Set(bands.map(a=>a.axis)).size!==bands.length||
    bands.some(a=>a.c!==bands[0].c))return;
  m.rule=bands[0].c;
  const palette=new Set(tiles.map(t=>t[0]));
  m.indicator=mode(tiles.filter(([v,b])=>v!==b&&!palette.has(b)).map(t=>t[1]));
  if(m.indicator==null)return;
  const v=strokes(m,tiles);
  m.goal=new Set(tiles.flatMap(([a,b],q)=>a===m.target||b===m.target?[q]:[]));
  if(!v.source.length||!m.goal.size)return;
  m.movable=bands.filter(b=>b.points.some(q=>tiles[q][1]!==m.rule)).map(b=>b.axis);
  const axes=[null,null];
  for(const b of bands)axes[b.axis]=b.j;
  const parts=regions(m,v.source);
  if(parts.length>6)return;
  m.controls=[...m.movable,...parts.map((_,i)=>2+i)];
  const s={axes,parts};
  s.selected=focus(m,s,v.marks);
  if(s.selected==null)return;
  m.s=m.initial=s;
  return m;
}
export function focus(m,s,marks){
  const counts=m.controls.map(id=>{
    const n=marks.filter(q=>id<2?vec(m,q)[id]===s.axes[id]:s.parts[id-2].includes(q)).length;
    return {id,n};
  }).sort((a,b)=>b.n-a.n);
  if(counts[0]?.n>0&&counts[0].n!==counts[1]?.n)return counts[0].id;
}
export function mirrors(rows){
  for(const {local:g,basis,axes,point} of orientations(rows)){
    const direct=g.at(-1)[0],target=g[0].at(-1);
    // Two perpendicular margins can both look uniform after a
    // transpose. Only one continues through their common corner.
    if(direct===target||g.at(-1).at(-1)!==target||!g.at(-1).slice(0,-1).every(v=>v===direct)||
      g.filter(r=>r.at(-1)===target).length<g.length*.7)continue;
    for(const pitch of [3,5,7]){
      const w=(g[0].length-1)/pitch,h=(g.length-1)/pitch;
      if(!Number.isInteger(w)||!Number.isInteger(h))continue;
      const m={pitch,w,h,direct,target,basis,point,directions:axes};
      const tiles=decode(m,g);
      if(tiles&&parse(m,tiles))return m;
    }
  }
}
