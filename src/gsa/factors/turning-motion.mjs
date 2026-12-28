// Adjacent parts can turn as one object. Estimate displacement from
// the joint centre only after a single transformation has explained
// every pixel. A loose mark may move in another direction or remain
// in place while the rest turns.
import {changes as transforms} from './orbits.mjs';
import {by,displacements,vector,key,midpoint,span} from './scene.mjs';

function components(parts,limit){
  const found=[],eligible=new Map(parts.map(t=>[t.i,t]));
  const seen=new Set();
  for(const t of parts){
    if(!t.neighbors||t.a*t.b>limit)continue;
    const group=[t];
    for(const item of group)for(const i of item.neighbors){
      const u=eligible.get(i);
      if(!u||u.a*u.b>limit||u.color===item.color)continue;
      if(!group.includes(u))group.push(u);
      if(item.i<u.i)add([item,u]);
    }
    if(group.length>2)add(group);
    function add(items){
      const signature=items.map(q=>q.i).sort((a,b)=>a-b).join();
      if(seen.has(signature))return;
      seen.add(signature);
      const bbox=[Math.min(...items.map(q=>q.x)),Math.min(...items.map(q=>q.y)),
        Math.max(...items.map(q=>q.r)),Math.max(...items.map(q=>q.s))];
      const [a,b]=span(bbox);
      if(a*b>limit)return;
      const tokens=Array(a*b).fill(-1),counts=[];
      let mass=0;
      for(const u of items){
        counts.push([u.color,u.area]);mass+=u.area;
        for(const [x,y] of u.mask)tokens[(y+u.y-bbox[1])*a+x+u.x-bbox[0]]=u.color;
      }
      counts.sort(([c,n],[d,m])=>c-d||n-m);
      const palette=JSON.stringify([Math.min(a,b),Math.max(a,b),counts]);
      const center=[bbox[0]+bbox[2],bbox[1]+bbox[3]];
      found.push({bbox,a,b,tokens,mass,parts:items,p:midpoint(bbox),center,palette});
    }
  }
  return found;
}
export function assemblies(delta,{limit=324,capacity=80}={}){
  if(!delta.lost.length||!delta.gain.length||delta.lost.length>capacity||delta.gain.length>capacity)return [];
  const left=components(delta.lost,limit),right=components(delta.gain,limit);
  const sources=by(left,t=>t.palette),targets=by(right,t=>t.palette);
  const possible=[];
  for(const [palette,before] of sources){
    const after=targets.get(palette);
    if(before.length!==1||after?.length!==1)continue;
    const a=before[0],b=after[0];
    const turns=transforms(a,b).filter(t=>t.fixed);
    if(!turns.length||turns.some(t=>t.d===0))continue;
    const d=vector(a.center,b.center).map(x=>x/2);
    if(!d.every(Number.isInteger))continue;
    possible.push({a,b,d,turns:turns.map(t=>t.d)});
  }
  // An unambiguous larger assembly supersedes its own subassemblies.
  // Equally plausible competing centres suspend the ambiguous reading.
  const consistent=(q,r)=>key(q.d)===key(r.d)&&key(q.a.center)===key(r.a.center);
  const touches=(q,r)=>q.a.parts.some(t=>r.a.parts.includes(t))||q.b.parts.some(t=>r.b.parts.includes(t));
  const top=possible.filter(q=>!possible.some(r=>r.a.mass>q.a.mass&&touches(q,r)));
  return top.filter((q,i)=>!top.some((r,j)=>i!==j&&touches(q,r)&&(!consistent(q,r)||j<i)));
}
function subject(g){
  const primary=g.parts.reduce((a,b)=>a.area>=b.area?a:b);
  return {...primary,p:g.p,bbox:g.bbox,a:g.a,b:g.b,scale:Math.max(g.a,g.b),area:g.mass,
    rectangular:g.a*g.b===g.mass,margin:Math.min(...g.parts.map(t=>t.margin))};
}
export function poseChanges(before,after,raw=displacements(before,after)){
  const groups=assemblies(raw);
  if(!groups.length)return raw;
  const old=new Set(groups.flatMap(g=>g.a.parts)),now=new Set(groups.flatMap(g=>g.b.parts));
  const pairs=raw.pairs.filter(t=>!old.has(t.old)&&!now.has(t.now));
  for(const {a,b,d,turns} of groups)if(d.some(Boolean))
    pairs.push({old:subject(a),now:subject(b),d,turns});
  return {...raw,pairs,groups};
}
