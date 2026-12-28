// Read a sequence of directional signs and a graph independently.
// A common fill is not necessary. The separator is determined by the
// relative positions of frames and sites, not a fixed display band.
import {basis} from './basis.mjs';
import {by,mode,inside,unit} from './scene.mjs';
import {arrow,frame} from './index-actions.mjs';
import {indices,distinct,only} from './collections.mjs';

export function signSets(s){
  const icons=[];
  for(const f of s.objects.filter(frame)){
    const pieces=s.objects.filter(t=>inside(t.bbox,f.bbox)&&!t.rectangular&&
      t.x+t.r===f.x+f.r&&t.y+t.s===f.y+f.s);
    const t=only(pieces);
    if(!t)continue;
    const axis=Number(t.b<t.a),pin=arrow(t,axis,true);
    if(!pin)continue;
    icons.push({f,t,d:(axis?1:3)+Number(pin.dir>0)});
  }
  return [...by(icons,a=>a.f.kind).values()].filter(v=>v.length>=2);
}

function fields(s){
  const sites=[];
  for(const t of s.objects){
    if(!t.rectangular||!t.margin||t.area<2)continue;
    const border=only(distinct(Array.from(t.neighbors,i=>s.all[i]?.color)));
    if(border!=null)sites.push({t,border});
  }
  return [...by(sites,p=>p.border+'/'+p.t.shape).values()]
    .filter(v=>v.length>=3).map(v=>v.map(a=>a.t));
}
function contacts(s,cells){
  const edges=new Map();
  for(const [i,t] of cells.entries()){
    for(const [x,y]of t.mask){
      if(x&&y&&x<t.a-1&&y<t.b-1)continue;
      for(const [dx,dy]of unit.slice(1)){
        if(dx===1&&x<t.a-1||dx===-1&&x||dy===1&&y<t.b-1||dy===-1&&y)continue;
        for(const off of [-1,0,1]){
          const core=off===0?2:1;
          const u=s.label([t.x+x+dx*core+dy*off,t.y+y+dy*core+dx*off]);
          if(!u||u.color===s.label([t.x+x+dx,t.y+y+dy]).color||cells.includes(u))continue;
          if(!edges.has(u))edges.set(u,new Set());
          edges.get(u).add(i);
        }
      }
    }
  }
  return [...edges].flatMap(([u,ids])=>ids.size===2?[{tone:u.color,ends:[...ids]}]:[]);
}

export function strands(points,links,close=true){
  const colors=[...by(links,t=>t.tone).values()];
  const ordered=colors.filter(v=>v.every(({ends:[a,b]})=>
    Math.abs(points[a][0]-points[b][0])>Math.abs(points[a][1]-points[b][1])))
    .sort((x,y)=>y.length-x.length)[0];
  if(!ordered)return;
  const labels=indices(points.length);
  for(const {ends:[a,b]} of ordered){
    const old=labels[b];
    for(let i=0;i<labels.length;i++)if(labels[i]===old)labels[i]=labels[a];
  }
  const layers=[...by(indices(points.length),i=>labels[i]).values()];
  const height=v=>v.reduce((n,i)=>n+points[i][1],0)/v.length;
  layers.sort((a,b)=>height(a)-height(b));
  const level=[],ports=points.map(()=>[]);
  for(const [k,layer]of layers.entries()){
    layer.sort((i,j)=>points[i][0]-points[j][0]);
    for(const [j,i]of layer.entries()){
      level[i]=k;
      ports[i][3]=layer[j-1]??(close?layer.at(-1):undefined);
      ports[i][4]=layer[j+1]??(close?layer[0]:undefined);
    }
  }
  // Resolve competing directions by the witnessed one-to-one support
  // of an edge type. Additional connections may merge on one side.
  const rest=colors.filter(v=>v!==ordered).map(group=>{
    const pairs=group.map(e=>e.ends).filter(([i,j])=>Math.abs(level[i]-level[j])===1)
      .map(([a,b])=>level[a]<level[b]?[a,b]:[b,a]);
    const terms=pairs.flatMap(([i,j])=>['source'+i,'sink'+j]);
    return {pairs,score:2*distinct(terms).length-terms.length};
  }).sort((a,b)=>b.score-a.score);
  for(const {pairs}of rest)for(const [i,j]of pairs){
    ports[i][2]??=j;ports[j][1]??=i;
  }
  return {ports,layers:layers.map(v=>v.length)};
}
export function diagrams(s){
  const commands=signSets(s);
  if(!commands.length)return [];
  const list=[];
  for(const group of fields(s)){
    const common=mode(group.map(t=>t.color));
    if(!group.some(t=>t.color!==common))continue;
    const edges=contacts(s,group);
    if(edges.length<group.length-1)continue;
    for(const signs of commands){
      for(const facing of [1,2,3,4])for(const cross of [1,2,3,4]){
        const frame=basis({facing,cross},s.w,s.h);
        if(!frame)continue;
        const xy=t=>frame.internal(t.p);
        const glyphs=signs.map(({f,t,d})=>({f,t,d:frame.command({d},true).d,at:xy(f)}))
          .sort((a,b)=>a.at[1]-b.at[1]||a.at[0]-b.at[0]);
        if(!group.every(t=>xy(t)[1]<glyphs[0].at[1]))continue;
        const cells=group.slice().sort((a,b)=>xy(a)[1]-xy(b)[1]||xy(a)[0]-xy(b)[0]);
        const ids=group.map(t=>cells.indexOf(t));
        const wires=edges.map(e=>({...e,ends:e.ends.map(i=>ids[i])}));
        const map=strands(cells.map(xy),wires);
        if(!map)continue;
        const x=glyphs.map(t=>t.at[0]);
        const alignment=frame.w-1-Math.min(...x)-Math.max(...x);
        const end=Math.max(...signs.flatMap(({f})=>[
          frame.internal([f.x,f.y])[1],frame.internal([f.r,f.s])[1]]));
        const balance=s.objects.filter(t=>xy(t)[1]>end&&t.color!==common)
          .reduce((n,t)=>n+t.area*(frame.w-1-2*xy(t)[0]),0);
        const rank=alignment+Math.sign(balance);
        const open=strands(cells.map(xy),wires,false);
        list.push({cells,glyphs,common,rank,...map,open:open.ports,links:wires.length,frame});
      }
    }
  }
  return list.sort((a,b)=>b.rank-a.rank);
}
