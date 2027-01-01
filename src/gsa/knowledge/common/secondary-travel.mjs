// Infer the possible *second* part of a displacement separately from
// the direct effect of an input. Bind a marker by contact with one face.
// An opposed or shortened movement is a challenge to the rule.
import {unit,key,at,vector,move} from '../../factors/scene.mjs';
import {coincide} from './effect-observation.mjs';

export function marks(scene,t,g,actor){
  if(!g.spend('inspected',4))return;
  const markers=[];
  for(const [d,v]of unit.entries()){
    if(!move(d))continue;
    const z=v[0]?0:1,a=1-z,side=z+(v[z]>0?2:0);
    const q=t.p.slice();q[z]=t.box[side]+v[z];
    if(q[z]<0||q[z]>=(z?scene.h:scene.w))continue;
    const bar=scene.label(q);
    if(bar&&bar.x<=actor[2]&&bar.r>=actor[0]&&bar.y<=actor[3]&&bar.s>=actor[1])continue;
    if(!bar?.bounded||!bar.rectangular||bar.bbox[a]!==t.box[a]||bar.bbox[a+2]!==t.box[a+2])continue;
    const length=bar.bbox[a+2]+1-bar.bbox[a],width=bar.bbox[z+2]+1-bar.bbox[z];
    if(length<=width)continue;
    markers.push({tag:bar.color+'/'+length+'/'+width,normal:v.map(i=>i?-i:0)});
  }
  if(markers.length===1)return markers[0];
}
export function identify(x,scene,g){
  const lines=new Map(),actor=x.sites.get(key(x.pose)).box;
  for(const site of x.sites.values()){
    if(!site.open||site.inset)continue;
    const m=marks(scene,site,g,actor);
    if(!m)continue;
    const line=[];
    for(let i=1;;i++){
      if(!g.spend('links'))return;
      const q=at(site.p,m.normal,i*x.pitch),v=x.sites.get(key(q));
      if(!v?.open||v.inset||coincide(v.p,x.location))break;
      line.push(v.index);
    }
    if(line.length)lines.set(site.index,{...m,line});
  }
  return {lines,observations:new Map(),revoked:new Set()};
}
export function revisit(x,from,d,to,options,g){
  const {motion}=x,ordinary=at(from,unit[d],x.pitch);
  const m=motion.lines.get(key(ordinary));
  if(!m||!g.spend('comparisons',m.line.length+1))return;
  const n=m.line.indexOf(key(to))+1;
  const diff=vector(ordinary,to);
  const record={ordinary,normal:m.normal,space:m.line.length,observed:n,diff};
  if(options.noRevision)return record;
  const old=motion.observations.get(m.tag);
  if(n){
    const fit={free:n===m.line.length&&(old?.free??true),
      fixed:(!old||old.fixed===n)?n:null,count:(old?.count??0)+1};
    motion.observations.set(m.tag,fit);
    return {...record,...fit};
  }
  if(!coincide(from,to)){
    const conflict=key(ordinary);
    motion.revoked.add(conflict);
    return {...record,revoked:conflict};
  }
  return record;
}
export function predictSite(x,to,allows,options){
  const {lines,observations,revoked}=x.motion,m=lines.get(to);
  if(!m||revoked.has(to)||!allows)return to;
  const fit=observations.get(m.tag);
  if(options.invertMotion)return to;
  if(allows('continuation','free-space')&&(fit?.free||!fit&&options.speculative))
    return m.line.at(-1);
  if((allows('continuation','constant')||allows('continuation','free-space'))&&fit?.fixed)
    return m.line[Math.min(fit.fixed,m.line.length)-1];
  return to;
}
export function connect(x,allows,options,g){
  const sites=new Map();
  for(const [id,site] of x.sites){
    if(!site.open&&!site.inset)continue;
    if(!g.spend('links',site.neighbors.length+1))return;
    const neighbors=[];
    for(const e of site.neighbors){
      if(!x.sites.get(e.to)?.open)continue;
      const to=predictSite(x,e.to,allows,options);
      if(to!==id)neighbors.push({d:e.d,to});
    }
    sites.set(id,{...site,neighbors});
  }
  if(sites.has(key(x.pose)))return sites;
}
