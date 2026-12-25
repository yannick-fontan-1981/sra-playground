// A figure may occupy one component, several fragments on the same
// support, or a contact group. Reduce only exact integer replications.
// The resulting relation survives renaming colours and moving both ends.
import {by,key,contains,taxicab,midpoint} from './scene.mjs';

function gcd(a,b){return b?gcd(b,a%b):a}
export function lattice(parts){
  const x=Math.min(...parts.map(t=>t.x)),y=Math.min(...parts.map(t=>t.y));
  const r=Math.max(...parts.map(t=>t.r)),s=Math.max(...parts.map(t=>t.s));
  const w=r+1-x,h=s+1-y;
  const pixels=new Int32Array(w*h).fill(-1);
  for(const t of parts)for(const [a,b] of t.mask)pixels[(t.y+b-y)*w+t.x+a-x]=t.color;
  let scale=gcd(w,h);
  for(let i=0;i<pixels.length&&scale>1;i++){
    if(i%w&&pixels[i]!==pixels[i-1])scale=gcd(scale,i%w);
    if(i>=w&&pixels[i]!==pixels[i-w])scale=gcd(scale,Math.floor(i/w));
  }
  return {a:w/scale,b:h/scale,w,h,pixels,scale,bbox:[x,y,r,s]};
}
export function reduce(parts){
  const {a,b,w,h,pixels,scale,bbox}=lattice(parts);
  if(Math.min(w,h)<2)return;
  if(a*b<=2||a*b>400)return;
  const tokens=[];
  for(let v=0;v<h;v+=scale)for(let u=0;u<w;u+=scale)tokens.push(pixels[v*w+u]);
  const palette=[...new Set(tokens.filter(t=>t>=0))].sort((x,y)=>x-y);
  if(palette.length<2&&tokens.every(t=>t>=0))return;
  const p=midpoint(bbox);
  return {a,b,bbox,p,scale,tokens,palette:palette.join(','),
    mass:tokens.filter(v=>v!==-1).length,identity:a+'x'+b+'/'+tokens.join(','),
    members:parts.map(t=>t.i)};
}
export function figures(scene){
  if(scene.figures)return scene.figures;
  const found=new Map();
  function include(parts){
    if(!parts.length||parts.length>48)return;
    const shape=reduce(parts);
    if(shape)found.set(key(shape.p)+'/'+shape.identity,shape);
  }
  const eligible=scene.objects.filter(t=>t.scale*3<=Math.min(scene.h,scene.w));
  const ids=new Set(eligible.map(t=>t.i));
  const seen=new Set();
  for(const t of eligible){
    if(!t.rectangular)include([t]);
    if(t.encloses.length){
      const inside=eligible.filter(x=>x!==t&&x.area<t.area&&
        contains(t.bbox,[x.x,x.y])&&contains(t.bbox,[x.r,x.s]));
      include(inside);
      if(inside.length>1)for(const list of by(inside,x=>x.color).values())include(list);
    }
    if(seen.has(t.i))continue;
    const group=[t];seen.add(t.i);
    const adjacent=u=>{
      const neighbors=new Set(u.neighbors);
      for(const [a,b] of u.mask)for(const dx of [-1,1])for(const dy of [-1,1]){
        const x=u.x+a+dx,y=u.y+b+dy;
        if(x>=0&&y>=0&&x<scene.w&&y<scene.h)neighbors.add(scene.labels[y*scene.w+x]);
      }
      return neighbors;
    };
    for(const u of group)for(const j of adjacent(u)){
      if(!ids.has(j)||seen.has(j))continue;
      seen.add(j);group.push(scene.all[j]);
    }
    if(group.length>1)include(group);
  }
  scene.figures=[...found.values()];
  return scene.figures;
}
const same=(a,b)=>key(a.p)===key(b.p)&&a.identity===b.identity;
const different=(a,b)=>key(a.p)===key(b.p)&&a.identity!==b.identity&&a.palette===b.palette&&
  a.mass===b.mass&&a.a*a.b===b.a*b.b;
export function convergence(previous,next){
  const past=figures(previous),current=figures(next);
  const before=by(past,t=>t.identity),positions=by(past,t=>key(t.p)),found=[];
  for(const [identity,items] of by(current,t=>t.identity)){
    if(items.length!==2||before.get(identity)?.length!==1)continue;
    const target=before.get(identity)[0];
    if(!items.some(t=>same(t,target)))continue;
    const updated=items.find(t=>!same(t,target));
    if(!updated||taxicab(updated.p,target.p)<=Math.max(updated.a,updated.b)*updated.scale)continue;
    const original=positions.get(key(updated.p))?.find(p=>different(p,updated));
    if(original)found.push({original,updated,target});
  }
  const pairs=new Map();
  for(const t of found){
    const id=key(t.target.p)+'/'+key(t.updated.p);
    if(!pairs.has(id)||pairs.get(id).target.mass<t.target.mass)pairs.set(id,t);
  }
  return [...pairs.values()];
}
export function recordAgreement(e,s,n,ref){
  const matches=convergence(s,n);
  if(!matches.length)return [];
  for(const {original,updated,target} of matches){
    const id=key(target.p)+'/'+target.identity;
    e.agreements.set(id,{original,updated,target,ref,against:0});
  }
  return matches.map(({updated,target})=>[updated.p,target.p]);
}
export function correspondences(e,s){
  if(!e.agreements.size)return [];
  const current=figures(s);
  return [...e.agreements.values()].filter(({updated,target,against})=>against===0&&
    current.some(t=>same(t,updated))&&current.some(t=>same(t,target)));
}
export function bindMatch(graph,link,i=0){
  const a=graph.node('changed/'+i,'station',{bounds:link.updated.bbox});
  const b=graph.node('standing/'+i,'site',{bounds:link.target.bbox});
  const display=graph.node('figure/'+i,'display',{shape:link.updated.identity});
  graph.echo(graph.link(a,'stationDisplay',display),[{ref:link.ref,changed:true}]);
  return graph.echo(graph.link(a,'stationTarget',b),[{ref:link.ref,equalAppearance:true}]);
}
// When one informative form occurs in two renditions, the difference
// itself poses a question. Different sizes allow for a second scale;
// a changing field can subsequently confirm or contradict the analogy.
export function discrepancies(s){
  const classes=by(figures(s),t=>[Math.min(t.a,t.b),Math.max(t.a,t.b),t.mass,t.palette].join('/'));
  const candidates=new Map();
  for(const items of classes.values()){
    if(items.length!==2)continue;
    const [a,b]=items;
    if(a.identity===b.identity)continue;
    if(taxicab(a.p,b.p)<Math.max(a.a,a.b,a.scale,b.scale)*2)continue;
    const edge=t=>Math.min(t.bbox[0],t.bbox[1],s.w-1-t.bbox[2],s.h-1-t.bbox[3]);
    if(edge(a)===edge(b))continue;
    const [target,display]=edge(a)>edge(b)?[a,b]:[b,a];
    const k=key(target.p);
    if(!candidates.has(k)||target.mass>candidates.get(k).target.mass)candidates.set(k,{target,display});
  }
  return [...candidates.values()];
}
export function centerOf(s,target){
  const parents=s.objects.filter(t=>t.encloses.length&&
    contains(t.bbox,[target.bbox[0],target.bbox[1]])&&contains(t.bbox,[target.bbox[2],target.bbox[3]])&&
    Math.min(t.a,t.b)*2>=Math.max(t.a,t.b)&&t.a*t.b<=target.a*target.b*target.scale**2*8);
  return parents.sort((a,b)=>a.a*a.b-b.a*b.b)[0]?.p??target.p;
}
