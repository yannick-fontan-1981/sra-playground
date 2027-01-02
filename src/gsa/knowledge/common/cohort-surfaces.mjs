// Membership in a collection is tested against an independent count.
// Distinguish an attribute carried by the participant, a mark attached
// to a place and a transient emphasis. None alone predicts a law.
import {key,by} from '../../factors/scene.mjs';
import {grounds} from './translated-grounds.mjs';
import {registers,confirmRegister,bag,difference} from './external-registers.mjs';

function samples(s,x,g){
  const [w,h]=x.size;
  if(!g.spend('inspected',x.sites.length*(w*h+2)))return;
  return x.sites.map(p=>{
    const x0=p[0]-Math.floor((w-1)/2),y0=p[1]-Math.floor((h-1)/2);
    const colors=new Map();
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const v=s.rows[y0+j][x0+i];
      if(!colors.has(v))colors.set(v,[]);
      colors.get(v).push(j*w+i);
    }
    return colors;
  });
}

function align(s,x,reads,register,background,g){
  const {current,target}=register;
  if(current.length>=reads.length)return;
  const markers=new Set(current);
  if(!g.spend('comparisons',reads.length*(markers.size+5)))return;
  const bodies=[],ink=[];
  for(const [site,row] of reads.entries()){
    const seen=[...markers].filter(c=>row.has(c));
    if(seen.length>1)return;
    if(!seen.length)continue;
    const [color]=seen;
    bodies.push({site,color});
    ink.push(color);
  }
  if(bag(current)!==bag(ink)||difference(target,ink)===0)return;
  if(!g.spend('comparisons',reads.length*5+x.sites.length*x.size[0]*x.size[1]))return;
  // Require an independently repeated silhouette across colors. A
  // conspicuous addition can partially obscure one such silhouette.
  const groups=by(bodies,v=>reads[v.site].get(v.color).join('/'));
  const typical=[...groups.values()].sort((a,b)=>b.length-a.length)[0];
  if(!typical||typical.length<=bodies.length/2)return;
  const model=typical[0],template=reads[model.site].get(model.color);
  const area=x.size[0]*x.size[1];
  const occupancy=new Map(bodies.map(t=>[t.site,t]));
  const bare=reads.filter((r,k)=>!occupancy.has(k));
  const votes=new Map();
  for(const row of bare)for(const [c,v]of row)if(c!==background)
    votes.set(c,(votes.get(c)??0)+v.length);
  const paper=[...votes].sort((a,b)=>b[1]-a[1])[0]?.[0];
  if(paper==null||markers.has(paper)||paper===background)return;
  const targetInks=new Set(target.exact??[target.uniform]);
  const patches=[],fine=[],unknown=[];
  for(const [site,row] of reads.entries()){
    const body=occupancy.get(site);
    const mask=body?new Set(row.get(body.color)):null;
    if(body&&template.filter(n=>mask.has(n)).length*2<template.length)return;
    for(const [c,v]of row){
      if(c===paper||c===background||c===body?.color)continue;
      if(v.length*2<template.length){
        fine.push({site,c});
      }else if(body){
        body.distinct=c;
      }else{
        patches.push({site,c,mark:v.join('/'),relevant:targetInks.has(c)});
      }
    }
  }
  for(const body of bodies){
    const shape=reads[body.site].get(body.color);
    if(body.distinct==null&&shape.join('/')!==template.join('/'))return;
  }
  const pairs=[],sources=[];
  for(const group of by(patches,v=>v.c+':'+v.mark).values()){
    if(group[0].relevant)sources.push(...group);
    else if(group.length===2)pairs.push(group.map(t=>t.site));
    else unknown.push(...group);
  }
  if(unknown.length||new Set(patches.map(t=>t.site)).size!==patches.length)return;
  const highlights=[...by(fine,v=>v.c).values()].filter(t=>t.length>=2&&t.every(u=>occupancy.has(u.site)));
  const hints=highlights.length===1?highlights[0]:[];
  const symbols=[...new Set([...targetInks,...markers])];
  if(symbols.includes(background)||symbols.includes(paper)||symbols.includes(x.marker))return;
  if(!g.spend('links',pairs.length*2+sources.length+bodies.length,1))return;
  return {...x,lookup:new Map(x.sites.map((p,k)=>[key(p),k])),background,paper,
    symbols,register,template,bodies,area,sources,pairs,hints,
    state:{active:-1,units:bodies.map(({site,color,distinct})=>({site,color,distinct}))}};
}

export function locate(scene,menu,g){
  if(!menu.includes(6))return;
  // A register can disqualify an entire family of partitions.
  // Test this inexpensive prerequisite before opening any geometry.
  const legends=registers(scene,g);
  if(!legends.length)return;
  const candidates=grounds(scene,g);
  if(!candidates.length||!g.spend('inspected',scene.all.length))return;
  const background=scene.all.reduce((prev,v)=>v.area>prev.area?v:prev).color;
  let proof;
  for(const x of candidates){
    const readings=samples(scene,x,g);
    if(!readings)return;
    for(const reg of legends){
      const candidate=align(scene,x,readings,reg,background,g);
      if(!candidate)continue;
      if(proof)return;
      proof=candidate;
    }
  }
  return g.stats.cuts.length?undefined:proof;
}

// Hold the visual hypotheses fixed for a transition. Require both
// the count in the external register and the location of each member.
// A prominent mark on an empty site measures a current invitation.
export function verifyField(scene,x,state,g){
  const tokens=state.units.map(t=>t.color);
  if(!confirmRegister(scene,x.register,tokens,g))return;
  const current=samples(scene,x,g);
  if(!current||!g.spend('comparisons',(x.template.length+3)*state.units.length+current.length*3))return;
  const occupied=new Set();
  for(const v of state.units){
    const body=current[v.site].get(v.color);
    if(!body||occupied.has(v.site))return;
    occupied.add(v.site);
    const present=new Set(body);
    const support=x.template.filter(k=>present.has(k)).length;
    if(v.distinct!=null){
      if(!current[v.site].has(v.distinct)||support*2<x.template.length)return;
    }else if(support<x.template.length)return;
  }
  const signals=x.hints[0]?.c;
  const revealed=[];
  let active=null;
  if(signals!=null){
    for(const [site,row] of current.entries()){
      if(!occupied.has(site)&&(row.get(signals)?.length??0)>x.template.length/2)revealed.push(site);
    }
    active=revealed.length>0;
  }
  return {population:tokens.length,registered:bag(tokens),revealed,active};
}
