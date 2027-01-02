// Occurrences are perceived afresh. A compact symbol can have several
// disjoint strokes. Never infer a destination from one moving stroke.
import {by,encloses,inside,taxicab} from '../../factors/scene.mjs';
import {orient,form} from '../../factors/orbits.mjs';
import {lattice,reduce} from '../../factors/figures.mjs';

export function scales(s,g){
  const rows=[];
  if(!g.spend('inspected',2*s.objects.length))return;
  const blocks=s.objects.filter(t=>t.rectangular&&t.scale>1&&t.margin<t.scale);
  for(const axis of [0,1]){
    for(const list of by(blocks,t=>t.shape+'@'+t.p[1-axis]).values()){
      if(list.length<3)continue;
      if(!g.spend('comparisons',list.length*(2+Math.ceil(Math.log2(list.length)))))return;
      list.sort((a,b)=>a.p[axis]-b.p[axis]);
      const step=list[1].p[axis]-list[0].p[axis];
      if(!step||list.some((t,i)=>t.p[axis]!==list[0].p[axis]+i*step))continue;
      rows.push({axis,list,origin:list[0].color,
        constant:list.every(v=>v.color===list[0].color)});
    }
  }
  return rows.sort((a,b)=>b.list.length-a.list.length);
}

// A row is a provisional counter. A receipt has to establish the
// next member independently of any movement in the rest of the field.
export function measureRow(s,ref,g,prior,obscured=[]){
  const result=[],pixels=ref.list.reduce((v,t)=>v+t.area,0);
  if(!g.spend('inspected',pixels))return;
  for(const t of ref.list){
    const counts=new Map();
    for(const [a,b]of t.mask){
      const c=s.rows[t.y+b]?.[t.x+a];
      if(c==null)return;
      counts.set(c,(counts.get(c)??0)+1);
    }
    let value=counts.keys().next().value;
    if(counts.size>1){
      // A majority can preserve an earlier reading. A mixed witness
      // may never, on that ground alone, establish a new transition.
      const i=result.length,old=prior?.[i];
      if(old==null||old===ref.origin||!(counts.get(old)>t.area/2))return;
      value=old;
      obscured.push(i);
    }
    result.push(value);
  }
  return result;
}
export function advanced(ref,was,now){
  if(!now||!was||now.length!==was.length)return;
  const changed=was.flatMap((c,i)=>c!==now[i]?[i]:[]);
  if(changed.length!==1||was[changed[0]]!==ref.origin)return false;
  return {index:changed[0],value:now[changed[0]]};
}
const separation=(r,s)=>[Math.max(r[0]-s[2],s[0]-r[2]),Math.max(r[1]-s[3],s[1]-r[3])];
function merge(rows,accept,combine,g){
  const groups=[],free=new Set(rows);
  for(const seed of rows){
    if(!free.delete(seed))continue;
    const selected=[seed];
    for(const a of selected){
      if(!g.spend('comparisons',free.size))return;
      for(const b of free){
        if(!accept(a,b))continue;
        selected.push(b);
        free.delete(b);
      }
    }
    if(!g.spend('formed',selected.length))return;
    const group=combine(selected);
    if(group)groups.push(group);
  }
  return groups;
}
const imageCost=rows=>
  (Math.max(...rows.map(t=>t.r))-Math.min(...rows.map(t=>t.x))+1)*
  (Math.max(...rows.map(t=>t.s))-Math.min(...rows.map(t=>t.y))+1);
function pieces(rows,g,options){
  const clusters=merge(rows,(u,v)=>{
    if(options.oneStroke)return false;
    const [x,y]=separation(u.bbox,v.bbox);
    if(Math.max(x,y)>1)return false;
    if(!g.spend('links',u.area+v.area))return false;
    const cells=new Set(v.mask.map(([i,j])=>(i+v.x)+','+(j+v.y)));
    return u.mask.some(([a,b])=>[-1,1].some(i=>[-1,1].some(j=>
      cells.has((a+u.x+i)+','+(b+u.y+j)))));
  },parts=>{
    if(!g.spend('inspected',imageCost(parts)*2))return;
    return {...lattice(parts),parts};
  },g);
  if(!clusters||g.stats.cuts.length)return;
  return merge(clusters,(a,b)=>{
    if(options.oneStroke)return false;
    const [x,y]=separation(a.bbox,b.bbox);
    if(inside(a.bbox,b.bbox)||inside(b.bbox,a.bbox))return false;
    return Math.min(x,y)<=0&&Math.max(x,y)<=1+Math.min(a.scale,b.scale);
  },group=>{
    const parts=group.flatMap(t=>t.parts);
    if(!g.spend('inspected',3*imageCost(parts)))return;
    return reduce(parts);
  },g);
}

export function occurrences(s,lines,g,options={}){
  const excluded=lines.flatMap(r=>r.list);
  if(!g.spend('inspected',s.all.length+s.objects.length*(excluded.length+1)))return;
  const ground=s.all.reduce((a,b)=>a.area>b.area?a:b).color;
  const items=s.objects.filter(t=>t.color!==ground&&!excluded.some(x=>encloses(x.bbox,t)));
  const raw=[];
  for(const group of by(items,t=>t.color).values()){
    const chunks=pieces(group,g,options);
    if(!chunks||g.stats.cuts.length)return;
    raw.push(...chunks);
  }
  if(!g.spend('comparisons',raw.length*raw.length))return;
  const list=raw.filter(t=>!raw.some(v=>v!==t&&inside(v.bbox,t.bbox)));
  g.held(list.length);
  return list.map(t=>{
    // inside(a,b) means that a is contained in b. A change in
    // attention does not imply a change of identity or the converse.
    const frames=raw.filter(v=>v!==t&&inside(t.bbox,v.bbox)&&
      taxicab(t.p,v.p)<=Math.max(t.scale,v.scale));
    const frame=frames.length===1?frames[0]:null;
    const mark=options.outerWitness&&frame?frame:t;
    return {...mark,p:t.p,box:t.bbox,emphasized:!!frame,
      ...frame&&{attention:frame.bbox}};
  }).sort((a,b)=>a.p[1]-b.p[1]||a.p[0]-b.p[0]);
}

// Exact integer replication is recoverable from reduce(). The signature
// keeps absolute scale, appearance and orientation as separate facts.
export function describe(tokens,g,{reflection=false}={}){
  const group=reflection?[0,1,2,3,4,5,6,7]:[0,3,5,6];
  const out=[];
  for(const t of tokens){
    const size=t.tokens.length;
    if(!g.spend('formed',size*(2*group.length+1)))return;
    const ink={...t,tokens:t.tokens.map(n=>Number(n>=0))};
    const poses=group.map(d=>form(orient(ink,d)));
    out.push({core:[...poses].sort()[0],scope:'public-mark',
      traits:{orientation:poses[0],size:t.scale,colour:t.palette}});
  }
  return out;
}
