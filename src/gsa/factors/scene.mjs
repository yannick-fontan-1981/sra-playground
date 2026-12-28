// Projection without a board template. Even multiplicity, a border or a
// rare colour is a relation to this scene, never an identifier.
import {geometricComponents} from '../../logos-engine/v6-native-observer.ts';
import {WorldGraph} from '../world-schema.mjs';

// Greatest common sampling period that reproduces every observed
// boundary. A homogeneous magnification changes the period in the
// same proportion. Internal edges constrain it even at the margins.
export const gcd=(a,b)=>b?gcd(b,a%b):a;
export function period(w,h,pixel){
  let scale=gcd(w,h);
  for(let y=0;y<h&&scale>1;y++)for(let x=0;x<w&&scale>1;x++){
    if(x&&pixel(x,y)!==pixel(x-1,y))scale=gcd(scale,x);
    if(y&&pixel(x,y)!==pixel(x,y-1))scale=gcd(scale,y);
  }
  return scale;
}
export const grain=s=>s.grain??=period(s.w,s.h,(x,y)=>s.rows[y][x]);
export const unit=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
export const move=d=>d>=1&&d<=4;
export const key=([x,y])=>x+','+y;
export const taxicab=([x,y],[u,v])=>Math.abs(x-u)+Math.abs(y-v);
export const midpoint=([x,y,u,v])=>[Math.floor((x+u)/2),Math.floor((y+v)/2)];
export const contains=([x,y,u,v],[a,b])=>x<=a&&a<=u&&y<=b&&b<=v;
export const inside=(a,b)=>a[0]>b[0]&&a[1]>b[1]&&a[2]<b[2]&&a[3]<b[3];
export const span=([x,y,u,v])=>[u+1-x,v+1-y];
export const vector=(p,q)=>[q[0]-p[0],q[1]-p[1]];
export const at=(p,d,n=1)=>[p[0]+d[0]*n,p[1]+d[1]*n];
export const by=(list,f)=>{
  const map=new Map();
  for(const t of list){const k=f(t);if(!map.has(k))map.set(k,[]);map.get(k).push(t)}
  return map;
};
export const mode=a=>[...by(a,x=>x)].sort(([,a],[,b])=>b.length-a.length)[0]?.[0];
export const address=t=>({p:t.p,box:t.bbox,kind:t.kind});
export const encloses=(box,t)=>contains(box,[t.x,t.y])&&contains(box,[t.r,t.s]);
export function positionLookup(sites){
  const lookup=new Map(sites.map(t=>[key(t.p),t]));
  return p=>lookup.get(key(p));
}
export const sameCommand=(a,b)=>a.d===b.d&&String(a.p)===String(b.p);
export function scan(rows,parts=geometricComponents(rows)){
  const h=rows.length,w=rows[0].length,labels=new Int32Array(h*w).fill(-1);
  const all=parts.map(({color,bbox,area,mask,rectangular,ambiguous},i)=>{
    const [a,b]=span(bbox),[x,y,r,s]=bbox,p=midpoint(bbox);
    const margin=Math.min(x,y,w-1-r,h-1-s),scale=Math.max(a,b);
    for(const [u,v] of mask)labels[(y+v)*w+x+u]=i;
    const mark=rectangular?'solid':mask.map(([u,v])=>v*a+u).sort((k,j)=>k-j).join('.');
    const shape=a+'x'+b+'/'+mark;
    const kind=color+'/'+shape;
    const bounded=a*2<=w&&b*2<=h;
    return {i,color,bbox,area,mask,rectangular,ambiguous,a,b,x,y,r,s,p,margin,scale,shape,kind,bounded,
      signature:kind+'@'+p,neighbors:new Set()};
  });
  const objects=all.filter(t=>t.bounded),label=([x,y])=>x>=0&&y>=0&&x<w&&y<h?all[labels[y*w+x]]:undefined;
  for(let i=0;i<labels.length;i++){
    const a=labels[i];
    if(a<0)continue;
    if(i%w&&a!==labels[i-1])all[a].neighbors.add(labels[i-1]),all[labels[i-1]]?.neighbors.add(a);
    if(i>=w&&a!==labels[i-w])all[a].neighbors.add(labels[i-w]),all[labels[i-w]]?.neighbors.add(a);
  }
  const inks=by(all,t=>t.color),kinds=by(objects,t=>t.kind),shapes=by(objects,t=>t.shape);
  const cells=by(objects,t=>[t.a,t.b].join());
  for(const t of objects){
    const ns=[...t.neighbors].map(i=>all[i]).filter(Boolean);
    t.largeNeighbors=ns.filter(u=>u.area>t.area);
    t.smallNeighbors=ns.filter(u=>u.area<t.area);
    t.count=inks.get(t.color).length;
    t.copies=kinds.get(t.kind).length;
    t.repeats=shapes.get(t.shape).length;
    t.comparable=cells.get([t.a,t.b].join()).length;
    t.container=t.largeNeighbors.find(u=>inside(t.bbox,u.bbox));
    t.encloses=t.smallNeighbors.filter(u=>inside(u.bbox,t.bbox));
    t.outer=t.neighbors.size===1&&!!t.container;
    t.point=label(t.p)===t?t.p:t.mask.reduce((best,[a,b])=>{
      const q=[a+t.x,b+t.y];return !best||taxicab(q,t.p)<taxicab(best,t.p)?q:best;
    },null);
  }
  return {h,w,rows,objects,all,inks,kinds,shapes,cells,label,labels};
}
export function descriptive(t){
  const repeat=t.repeats>1,isolated=t.count===1;
  return {
    uniform:t.rectangular,square:t.a===t.b,slender:Math.min(t.a,t.b)*2<t.scale,
    dot:t.area===1,line:Math.min(t.a,t.b)===1,filled:t.area*2>t.a*t.b,
    edge:t.margin===0,marginal:t.margin<t.scale,deep:t.margin>=t.scale*2,
    solitary:isolated,twin:t.count===2,rare:t.count<=2,replica:t.copies>1,
    pair:t.copies===2,series:t.copies>2,repeat,variety:t.repeats>t.copies,
    echoes:t.comparable>t.repeats,unit:t.comparable>2,
    surround:t.encloses.length>0,embedded:!!t.container,isolated:t.outer,
    junction:t.neighbors.size>2,contact:t.neighbors.size===2,
    marks:t.smallNeighbors.length>0,inset:t.largeNeighbors.length===1,
    partition:t.largeNeighbors.length>1,pattern:t.smallNeighbors.length>1,
    boundary:t.largeNeighbors.some(v=>v.margin===0),
    homologue:t.largeNeighbors.some(v=>v.bounded&&v.a===v.b),
  };
}
export function representation(scene,ref,tick){
  const graph=new WorldGraph(ref,tick);
  for(const t of scene.all)graph.node('o'+t.i,'component',{box:t.bbox,hue:t.color,area:t.area});
  for(const [color,group] of scene.inks){
    const population=graph.node('p'+color,'population',{size:group.length});
    for(const t of group)graph.link('o'+t.i,'member',population);
  }
  for(const t of scene.objects){
    const a='o'+t.i;
    if(t.container)graph.echo(graph.link(a,'enclosure','o'+t.container.i));
    if(t.copies===2){
      const other=scene.kinds.get(t.kind).find(x=>x!==t);
      graph.echo(graph.link(a,'twin','o'+other.i));
    }
    if(t.count>1&&t.copies===1)graph.echo(graph.link(a,'contrast','p'+t.color));
  }
  return graph;
}

// Observe claimed translations by exact shape. Mere disappearance, a
// many-to-one match or a tie supplies no positive correspondence.
export function displacements(scene,next){
  const fixed=new Set(next.objects.map(t=>t.signature));
  const past=new Set(scene.objects.map(t=>t.signature));
  const lost=scene.objects.filter(t=>!fixed.has(t.signature));
  const gain=next.objects.filter(t=>!past.has(t.signature));
  const before=by(lost,t=>t.kind),after=by(gain,t=>t.kind);
  const pairs=[];
  const near=(t,group)=>{
    let best,dist=Infinity;
    for(const u of group){
      const d=taxicab(t.p,u.p);
      if(d<dist){best=u;dist=d}
      else if(d===dist)best=undefined;
    }
    return best;
  };
  for(const t of lost){
    const other=after.get(t.kind);
    if(!other)continue;
    const n=near(t,other);
    if(!n||near(n,before.get(t.kind))!==t)continue;
    const d=vector(t.p,n.p);
    pairs.push({old:t,now:n,d});
  }
  return {pairs,lost,gain,fixed};
}
export function locus(scene,[x,y]){
  const t=scene.label([x,y]);
  if(t?.bounded)return t;
  return scene.objects.filter(v=>contains(v.bbox,[x,y])).sort((a,b)=>a.area-b.area)[0];
}
