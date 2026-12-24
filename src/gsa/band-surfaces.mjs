import {local,repeated} from './crossing-layout.mjs';
import {hue,front,length} from './layer-reservations.mjs';

const pack=a=>a.map(t=>t===null?'*':t.toString(16)).join('');
export function bands(m,s){
  const cells=[],active=front(m,s,s.selected);
  for(let i=0;i<m.h;i++)for(let j=0;j<m.w;j++){
    const face=Array(m.side*m.side).fill(m.blank);
    for(const z of [0,1]){
      for(const [id,t] of [[i,j],[m.h+j,i]]){
        if(s.paths[id][t]!==z)continue;
        const solid=z&&s.paths[id].length===length(m,id);
        for(let v=0;v<m.side;v++)for(let u=0;u<m.side;u++){
          const outside=id<m.h?v===(z?m.side-1:0):u===(z?0:m.side-1);
          if(solid||!outside)face[v*m.side+u]=hue(s,id);
        }
      }
    }
    if(active[0]===i&&active[1]===j)face[m.r*m.side+m.r]=null;
    cells.push(pack(face));
  }
  const lamps=s.paths.map((t,i)=>t.length===length(m,i)?hue(s,i):null);
  return {cells,lamps,selected:s.selected,palette:s.palette};
}
export function readBands(m,rows){
  const g=local(m,rows),cells=[];
  for(const y of m.y)for(const x of m.x){
    const face=[];
    for(let v=-m.r;v<=m.r;v++)for(let u=-m.r;u<=m.r;u++){
      const a=g[y+v][x+u];
      face.push(!u&&!v&&a!==m.blank&&!m.palettes[0].includes(a)?null:a);
    }
    cells.push(pack(face));
  }
  const selected=m.borders.findIndex(([x,y])=>g[y][x]!==m.floor);
  const palette=m.controls.map(line=>line.map(([x,y])=>g[y][x]));
  const lamps=m.ends.map(([x,y])=>g[y][x]===m.lamp?null:g[y][x-m.k]);
  return {cells,lamps,selected,palette};
}
