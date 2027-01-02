// Hypothesis: two interchangeable alphabets refer to regions of one
// collection. Their different *shapes* suggest different services. A
// region is not evidence that it contains a goal.
import {contains} from '../../factors/scene.mjs';

const distance=(t,k,c)=>Math.min(c-t.bbox[k],t.bbox[k+2]-c);
const distinct=a=>new Set(a).size;
const apart=a=>distinct(a.flat())===a.flat().length;
const within=(b,p)=>contains(b,p);
const split=(boxes,points)=>boxes.map(b=>points.flatMap((p,i)=>within(b,p)?[i]:[]));

function bands(scene,g){
  if(!g.spend('inspected',2*scene.objects.length))return [];
  const groups=new Map();
  for(const t of scene.objects){
    if(!t.margin||Math.min(t.a,t.b)<2)continue;
    for(const k of [0,1]){
      const key=[t.shape,k,t.p[k]].join('|');
      if(!groups.has(key))groups.set(key,{k,line:t.p[k],marks:[]});
      groups.get(key).marks.push(t);
    }
  }
  const out=[];
  for(const {k,line,marks}of groups.values()){
    if(marks.length<2||distinct(marks.map(t=>t.color))!==marks.length)continue;
    if(!g.spend('formed',marks.length*Math.ceil(Math.log2(marks.length))))break;
    marks.sort((a,b)=>a.p[1-k]-b.p[1-k]);
    const colors=marks.map(t=>t.color);
    const t=marks[0];
    out.push({k,line,marks,colors,density:t.area/(t.a*t.b),pad:distance(t,k,line)});
  }
  return out;
}

function outlines(scene,{k,line,pad,colors},g){
  const boxes=[];
  for(const ink of colors){
    const members=scene.inks.get(ink);
    if(!members||!g.spend('inspected',members.length+members.reduce((n,t)=>n+t.area,0)))return;
    const ext=[Infinity,Infinity,-Infinity,-Infinity],sites=[];
    for(const t of members)for(const [a,b]of t.mask){
      const p=[t.x+a,t.y+b];
      if(Math.abs(p[k]-line)<=pad)continue;
      sites.push(p);
      for(let i=0;i<2;i++){
        ext[i]=Math.min(ext[i],p[i]);
        ext[2+i]=Math.max(ext[2+i],p[i]);
      }
    }
    if(!sites.length||ext[0]>=ext[2]||ext[1]>=ext[3]||!g.spend('comparisons',sites.length))return;
    const onEdge=sites.filter(([x,y])=>x===ext[0]||x===ext[2]||y===ext[1]||y===ext[3]);
    if(onEdge.length*2<sites.length)return;
    boxes.push(ext);
  }
  return boxes;
}

function checkPartition(scene,{colors},boxes,g){
  let best;
  for(const family of scene.kinds.values()){
    const t=family[0];
    if(colors.includes(t.color)||family.length<boxes.length||Math.min(t.a,t.b)<2)continue;
    if(!g.spend('comparisons',family.length*(2*boxes.length+3)))return;
    const points=family.map(t=>t.p).filter(p=>boxes.some(b=>within(b,p)));
    if(distinct(points.map(p=>p[0]))*distinct(points.map(p=>p[1]))!==points.length)continue;
    const parts=split(boxes,points);
    if(parts.some(a=>!a.length)||!apart(parts))continue;
    if(!best||points.length>best.points.length||points.length===best.points.length&&t.area>best.area)
      best={points,parts,area:t.area};
  }
  return best;
}

export function collections(scene,menu,g){
  if(!menu.includes(6))return;
  const groups=bands(scene,g);
  if(!g.spend('links',groups.length*groups.length))return;
  for(const a of groups)for(const b of groups){
    if(a.k!==b.k||a.line!==b.line||a.density<=b.density||b.colors.length!==a.colors.length||
      !a.colors.every(c=>b.colors.includes(c)))continue;
    const {colors,k,line}=a,region={colors,k,line,pad:Math.max(a.pad,b.pad)};
    const boxes=outlines(scene,region,g);
    if(!boxes)continue;
    const collection=checkPartition(scene,region,boxes,g);
    if(!collection||!g.spend('formed',scene.objects.length+colors.length*2,1))continue;
    const panel=[...a.marks,...b.marks];
    if(!g.spend('constraints',scene.all.length*panel.length))return;
    const container=scene.all.filter(t=>panel.every(u=>within(t.bbox,u.p)))
      .sort((u,v)=>u.a*u.b-v.a*v.b)[0];
    const auxiliaries=scene.objects.filter(t=>container&&t.container===container&&
      t.p[k]===line&&Math.min(t.a,t.b)>1&&!colors.includes(t.color)&&
      !panel.some(u=>within(u.bbox,t.p)))
      .sort((u,v)=>u.area-v.area).map(t=>t.p);
    return {...collection,region,auxiliaries,
      filled:a.marks.map(t=>t.p),outlined:colors.map(c=>b.marks.find(t=>t.color===c).p)};
  }
}

export function locate(scene,ref,g){
  const boxes=outlines(scene,ref.region,g);
  if(!boxes||!g.spend('comparisons',ref.points.length*boxes.length))return;
  const parts=split(boxes,ref.points);
  if(parts.every(s=>s.length)&&apart(parts))return parts;
}

export function sameGroup(a,b){
  if(!a||!b||a.length!==b.length)return false;
  const accepts=new Set(a);
  return b.every(v=>accepts.has(v));
}

// A read restricted to designated witnesses does not treat a changed
// control or a depleted resource as an answer about the collection.
export function footprint(before,after,ref,g){
  if(!g.spend('inspected',ref.points.length))return;
  return ref.points.flatMap(([x,y],i)=>before.rows[y][x]!==after.rows[y][x]?[i]:[]);
}

// A signal can be about the object even when it does not repaint it.
// Require a *new*, closed trace with a unique enclosed witness. The
// display may also remove a preceding trace around a different witness.
export function frameAround(before,after,ref,index,g){
  const [x,y]=ref.points[index];
  if(!g.spend('inspected',after.objects.length))return;
  for(const t of after.objects){
    if(!(t.x<x&&x<t.r&&t.y<y&&y<t.s&&t.area===2*(t.a+t.b-2)))continue;
    if(!g.spend('comparisons',t.area+ref.points.length))return;
    if(!t.mask.every(([a,b])=>!a||!b||a===t.a-1||b===t.b-1))continue;
    if(!t.mask.some(([a,b])=>before.rows[t.y+b][t.x+a]!==t.color))continue;
    if(!ref.points.some((p,i)=>i!==index&&within(t.bbox,p)))return {box:t.bbox,recipient:index};
  }
  return null;
}

// A clear surround is a clue, not a claim that this signal will occur.
export function distinguishable(ref,index,g){
  if(!g.spend('comparisons',ref.points.length))return;
  const [x,y]=ref.points[index];
  return !ref.points.some(([a,b],i)=>i!==index&&Math.max(Math.abs(a-x),Math.abs(b-y))<3);
}
