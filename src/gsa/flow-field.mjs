import {orientations} from './visual-axes.mjs';
import {components} from './terrain-panel.mjs';
import {range} from './law-program.mjs';

export function sample(m,g){
  return range(m.w*m.w).map(q=>{
    const [x,y]=m.cell(q);
    return g[y][x];
  });
}
const isWall=(m,q)=>m.colors[q]===m.wall;
function decode(view){
  const {basis,local:g,point,axes}=view,W=g[0].length;
  if(W!==g.length||!g[0].every(c=>c===g[0][0])||g.at(-1)[0]===g[0][0])return;
  const wall=g.at(-1)[0],gauge=g[0][0];
  if(!g.at(-1).every(c=>c===wall))return;
  const cs=components(g);
  const floor=cs.filter(t=>t.ink!==wall&&t.ink!==gauge).sort((a,b)=>b.area-a.area)[0]?.ink;
  const pitches=[...new Set(cs.filter(t=>t.rectangular&&t.w===t.h&&t.w>=2&&
    t.ink!==wall&&t.ink!==floor).map(t=>t.w))];
  for(const n of pitches){
    // A cap / seed pair and a row of exposed boundary give a common
    // lattice even if one side of the field has no visible border.
    for(let o=0;o<=n;o++){
      const w=(W-o*2)/n;
      if(w<5||!Number.isInteger(w))continue;
      const cell=q=>[o+q%w*n+(n>>1),o+Math.floor(q/w)*n+(n>>1)];
      const m={n,o,w,cell,basis,axes,point,floor,wall,gauge};
      const colors=m.colors=sample(m,g);
      if(!colors.slice(-w).every(c=>c===wall))continue;
      const seeds=range(w).filter(i=>colors[i]!==floor&&colors[i]!==wall);
      if(!seeds.length)continue;
      m.cap=colors[seeds[0]];m.dye=colors[seeds[0]+w];
      if(new Set([floor,wall,gauge,m.cap,m.dye]).size!==5||
        seeds.some(i=>colors[i]!==m.cap||colors[i+w]!==m.dye))continue;
      if(colors.some((v,i)=>v===m.dye&&!seeds.includes(i-w)))continue;
      const lattice=colors.every((v,i)=>{
        const [a,b]=cell(i);
        for(let y=b-(n>>1);y<b-(n>>1)+n;y++)for(let x=a-(n>>1);x<a-(n>>1)+n;x++)
          if(y&&g[y][x]!==v)return false;
        return true;
      });
      if(!lattice)continue;
      m.seeds=seeds.map(i=>i+w);
      return m;
    }
  }
}
function parts(m,prior){
  const {colors:c,w,wall,floor,dye,cap}=m;
  const islands=components(range(w).map(y=>c.slice(y*w,y*w+w))).filter(t=>![wall,floor,dye,cap].includes(t.ink));
  const cups=[],bodies=[],patterns=[];
  for(const t of islands){
    const q=t.y*w+t.x,coords=range(t.w*t.h).map(i=>i%t.w+Math.floor(i/t.w)*w);
    const missing=coords.filter(k=>c[q+k]!==t.ink);
    if(t.area===5&&missing.length===1&&(t.h===2||t.w===2)){
      const hole=q+missing[0],x=hole%w-t.x,y=Math.floor(hole/w)-t.y;
      if(c[hole]!==floor||t.h===2&&x!==1||t.w===2&&y!==1)return;
      const d=t.h===2?(y?-w:w):(x?-1:1);
      cups.push({hole,d,ink:t.ink,mask:coords.filter(k=>k!==missing[0]).map(k=>k+q)});
      continue;
    }
    const corner=t.w===2&&t.h===2&&t.area===3;
    if(!corner&&!t.rectangular||!corner&&Math.min(t.w,t.h)!==1)return;
    patterns.push({pos:q,w:t.w,h:t.h,mask:coords.filter(k=>c[q+k]===t.ink),
      ink:t.ink,corner,gap:corner?missing[0]:undefined});
  }
  if(!cups.length||!patterns.length||cups.some(t=>t.ink!==cups[0].ink))return;
  const skip=new Set();
  for(const x of patterns){
    if(skip.has(x))continue;
    const pin=x.pos+x.w;
    if(x.h===1&&x.pos%w+x.w<w-1&&c[pin]===cap){
      const y=patterns.find(t=>t.pos===pin+1&&t.h===1&&t.ink===x.ink);
      if(!y)return;
      x.mask=range(x.w+y.w+1);
      x.source=x.w;x.w=x.mask.length;skip.add(y);
    }
    bodies.push(x);
  }
  if(c.filter(v=>v===cap).length!==m.seeds.length+bodies.filter(t=>t.source!=null).length)return;
  const unique=bodies.filter(t=>bodies.filter(u=>u.ink===t.ink).length===1);
  const pick=unique.find(t=>t.ink===prior?.selected)??(unique.length===1?unique[0]:undefined);
  if(!pick)return;
  const blocked=new Set();
  // Leave a free passage around every mouth. A side receiver only
  // restricts the rows in its vicinity.
  for(const t of cups)for(const q of [...t.mask,t.hole]){
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)
      if(q%w+dx>=0&&q%w+dx<w)blocked.add(q+dx+dy*w);
  }
  for(const q of m.seeds){blocked.add(q);blocked.add(q-w)}
  const fixed=c.slice();
  for(const b of bodies)for(const i of b.mask)fixed[b.pos+i]=floor;
  const top=Math.max(...m.seeds.map(q=>Math.floor(q/w)))+2;
  const bottom=Math.min(...cups.filter(t=>t.d===w).map(t=>Math.floor(t.hole/w)-1),w);
  for(const b of bodies){
    b.inactive=b===pick?prior?.[b.corner?'elbow':'bar']:b.ink;
    b.legal=new Set();
    for(let y=top;y<=bottom-b.h;y++)for(let x=0;x<=w-b.w;x++){
      const q=y*w+x;
      if(b.mask.every(i=>!blocked.has(q+i)&&!isWall(m,q+i)))b.legal.add(q);
    }
  }
  const s={pos:bodies.map(b=>b.pos),focus:bodies.indexOf(pick)};
  return Object.assign(m,{cups,bodies,s,fixed,selected:pick.ink,
    bar:bodies.find(b=>!b.corner&&b!==pick)?.ink??prior?.bar,
    elbow:bodies.find(b=>b.corner&&b!==pick)?.ink??prior?.elbow});
}
export function flowField(rows,prior){
  for(const v of orientations(rows)){
    const m=decode(v);
    if(m&&parts(m,prior))return m;
  }
}
