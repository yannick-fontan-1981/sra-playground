// Infer a directed diagram and a word written in a separate band. Read
// wires by contact with the contour. Proximity of centers is not an edge.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {orientations} from './visual-axes.mjs';
import {range} from './law-program.mjs';
const mode=a=>{
  const counts=new Map();
  for(const t of a)counts.set(t,(counts.get(t)??0)+1);
  return [...counts].sort((a,b)=>b[1]-a[1])[0]?.[0];
};
const same=(a,c)=>a.every(t=>t===c);
const square=c=>c.bbox[2]-c.bbox[0]===c.bbox[3]-c.bbox[1];
function frames(parts){
  return parts.filter(c=>square(c)&&c.area===4*(c.bbox[2]-c.bbox[0])&&c.bbox[2]-c.bbox[0]>=4&&
    c.mask.every(([x,y])=>!x||!y||x===c.bbox[2]-c.bbox[0]||y===c.bbox[3]-c.bbox[1]));
}
function triangle(frame,parts){
  const [l,t,r,b]=frame.bbox;
  for(const {mask,bbox:[x,y,x2,y2],color} of parts){
    if(x<=l||x2>=r||y<=t||y2>=b||x+x2!==l+r||y+y2!==t+b)continue;
    const dx=x2-x,dy=y2-y;
    if(dx===dy||mask.length<5)continue;
    const counts=range(Math.min(dx,dy)+1).map(i=>mask.filter(p=>p[dx>dy?1:0]===i).length);
    if(counts[0]===counts.at(-1))continue;
    const increasing=counts[0]<counts.at(-1);
    if(counts.some((v,i)=>i&&v!==counts[i-1]&&(v>counts[i-1])!==increasing))continue;
    return {direction:dx>dy?(increasing?1:2):(increasing?3:4),color,x:(x+x2)/2,y:(y+y2)/2,box:frame.bbox};
  }
}

function seats(r,stop,border){
  const list=[];
  const width=r[0].length;
  for(let y=1;y<stop-1;y++)for(let x=1;x<width-1;x++){
    if(r[y-1][x]!==border||r[y][x-1]!==border||r[y][x]===border)continue;
    let n=1;
    while(x+n<width&&r[y-1][x+n]===border&&r[y][x+n]===r[y][x])n++;
    if(n<2||y+n>=stop||x+n>=width)continue;
    if(!same(r[y+n].slice(x,x+n),border))continue;
    if(!r.slice(y,y+n).every(row=>row[x-1]===border&&row[x+n]===border&&same(row.slice(x,x+n),r[y][x])))continue;
    list.push({x,y,n,ink:r[y][x]});
  }
  const scale=mode(list.map(t=>t.n));
  return list.filter(t=>t.n===scale).map((p,id)=>({...p,id,ports:[]}));
}
function connect(nodes,parts,border,ground,stop){
  const edges=[];
  for(const {bbox:[x,y],mask,color} of parts){
    if(y>=stop||color===border||color===ground)continue;
    const meet=nodes.filter(p=>mask.some(([i,j])=>{
      const a=Math.max(0,p.x-x-i,x+i+1-p.x-p.n),b=Math.max(0,p.y-y-j,y+j+1-p.y-p.n);
      return a+b===2;
    }));
    if(meet.length!==2)continue;
    edges.push({color,a:meet[0],b:meet[1]});
  }
  // A layer consists of horizontal chains. Find a pigment whose edges
  // are consistently more horizontal than vertical. Close each chain as
  // a hypothesis and keep missing vertical ports distinct from loops.
  const pigments=[...new Set(edges.map(e=>e.color))];
  const cross=pigments.map(color=>edges.filter(e=>e.color===color))
    .filter(es=>es.every(({a,b})=>Math.abs(a.x-b.x)>Math.abs(a.y-b.y)))
    .sort((a,b)=>b.length-a.length)[0];
  if(!cross||cross.length<2)return;
  const keys=nodes.map(t=>t.id);
  for(const {a,b} of cross){
    const other=keys[b.id];
    for(const t of nodes)if(keys[t.id]===other)keys[t.id]=keys[a.id];
  }
  const layers=[...new Set(keys)].map(k=>nodes.filter(t=>keys[t.id]===k).sort((a,b)=>a.x-b.x))
    .sort((a,b)=>a[0].y-b[0].y);
  if(layers.length<2)return;
  for(const [i,ring] of layers.entries())for(const [j,t] of ring.entries()){
    t.layer=i;t.offset=j;
    t.ports[3]=ring[(j+ring.length-1)%ring.length].id;
    t.ports[4]=ring[(j+1)%ring.length].id;
  }
  const vertical=edges.filter(({a,b})=>Math.abs(a.layer-b.layer)===1);
  // A secondary link often joins a large ring to a smaller ring.
  // Prefer the pigment that forms the largest unambiguous matching.
  const quality=color=>{
    const ends=vertical.filter(e=>e.color===color).flatMap(({a,b})=>['o'+a.id,'i'+b.id]);
    return 2*new Set(ends).size-ends.length;
  };
  const ranked=pigments.filter(c=>c!==cross[0].color).sort((a,b)=>quality(b)-quality(a));
  if(!ranked.length)return;
  for(const color of ranked)for(const e of vertical.filter(e=>e.color===color)){
    const {a,b}=e;
    a.ports[2]??=b.id;
    b.ports[1]??=a.id;
  }
  if(nodes.some(t=>t.layer&&t.ports[1]==null||t.layer+1<layers.length&&t.ports[2]==null))return;
  return layers.map(layer=>layer.length);
}
export function diagram(rows,knownTarget){
  if(frames(geometricComponents(rows)).length<2)return;
  const candidates=[];
  for(const {local:r,point,basis} of orientations(rows)){
    const parts=geometricComponents(r),boxes=frames(parts);
    const frameColor=mode(boxes.map(t=>t.color));
    const icons=boxes.filter(t=>t.color===frameColor).map(t=>triangle(t,parts)).filter(Boolean)
      .sort((a,b)=>a.box[1]-b.box[1]||a.box[0]-b.box[0]);
    if(icons.length<2||!icons.every(t=>t.color===icons[0].color)||icons[0].box[1]<r.length/3)continue;
    const stop=icons[0].box[1],border=icons[0].color;
    const nodes=seats(r,stop,border);
    if(nodes.length<3)continue;
    const ground=mode(nodes.map(t=>t.ink));
    const accents=[...new Set(nodes.filter(t=>t.ink!==ground).map(t=>t.ink))];
    if(!accents.length||accents.length>6)continue;
    const layers=connect(nodes,parts,border,ground,stop);
    if(!layers)continue;
    // Text rows are normally left aligned. With symmetric margins a
    // short progress strip under the text supplies a second cue.
    const left=icons[0].box[0],right=r[0].length-1-Math.max(...icons.map(t=>t.box[2]));
    const tail=r.slice(Math.max(...icons.map(t=>t.box[3]))+1);
    let gravity=0;
    for(const row of tail)for(let i=0;i<row.length;i++)if(row[i]!==ground)gravity+=(row.length-1)/2-i;
    const rank=right-left+Math.sign(gravity);
    const target=accents.includes(knownTarget)?knownTarget:accents.length===1?accents[0]:undefined;
    candidates.push({basis,point,nodes,icons,frameColor,ground,accents,layers,target,rank,stop});
  }
  return candidates.sort((a,b)=>b.rank-a.rank)[0];
}
export const localRows=(m,r)=>orientations(r,m.basis).next().value.local;
const cell=(r,p,c)=>r.slice(p.y,p.y+p.n).every(t=>same(t.slice(p.x,p.x+p.n),c));
export function activation(m,rows){
  const r=localRows(m,rows);
  const first=m.icons[0],color=r[first.y][first.x];
  const changed=m.nodes.filter(t=>!cell(r,t,t.ink));
  const armed=m.icons.every(t=>r[t.y][t.x]===color)&&color!==first.color;
  if(changed.length!==1||!armed)return;
  const p=changed[0],ink=r[p.y][p.x];
  if(!cell(r,p,ink))return;
  return {p:p.id,ink,color,border:r[first.box[1]][first.box[0]]};
}
// Segment at active instruction borders. The last frame of a segment
// locates the actual landing. Intermediate raster interpolations are
// not extra ports, even when they happen to cross an existing vertex.
export function readFlight(m,film){
  if(!film?.length||!m.arm)return;
  const groups=[];
  for(const source of film){
    const r=localRows(m,source);
    const index=m.icons.findIndex(t=>r[t.box[1]][t.box[0]]===m.arm.border);
    if(index<0){if(groups.length)break;continue}
    if(index>groups.length||index<groups.length-1)break;
    const p=m.nodes.find(t=>cell(r,t,m.arm.ink))?.id;
    (groups[index]??=[]).push(p);
  }
  if(!groups.length)return;
  const lengths=groups.map(g=>g.length);
  // When every arrow triggers several reactions, the shortest lit
  // interval can itself contain multiple segments. Find a common beat
  // that lands on seats. A final status frame may repeat the last seat.
  const periods=range(Math.min(...lengths)).map(i=>i+1).filter(period=>groups.every((g,i)=>{
    const tail=g.length%period;
    if(tail&&(tail!==1||i!==groups.length-1||g.at(-2)!==g.at(-1)))return false;
    for(let j=period-1;j<g.length;j+=period)if(g[j]==null)return false;
    return true;
  }));
  const unit=periods.includes(m.period)?m.period:periods[0];
  if(!unit)return;
  const paths=groups.map(g=>g.filter((_,i)=>(i+1)%unit===0));
  return {paths,unit,periods,endpoints:groups.map(g=>g.at(-1)),lengths};
}
