// Infer an occupied sublattice, its dominant footprint and the pieces
// that differ from the regular population. Location, availability and
// occupancy are distinct. A highlighted site can still be empty.
import {at,by,contains,vector} from './scene.mjs';
import {interleavedBoards} from './lattice-chart.mjs';
import {framedCounts} from './framed-counts.mjs';

const code=JSON.stringify;
const mode=map=>[...map].sort((a,b)=>b[1].length-a[1].length)[0];
const within=(t,box)=>contains(box,t.p);
function exteriorObjects(s,points,d){
  const box=[0,1].map(k=>Math.min(...points.map(p=>p[k]))-d)
    .concat([0,1].map(k=>Math.max(...points.map(p=>p[k]))+d));
  return s.objects.filter(t=>!within(t,box));
}
function footprint(s,centre,r){
  const colors=[];
  for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
    const [u,v]=at(centre,[x,y]);
    const c=s.rows[v]?.[u];
    if(c==null)return;
    colors.push(c);
  }
  return colors;
}
export function exposedMarker(s,field,q){
  const marker=field.stationary.get(q);
  if(!marker)return;
  const v=footprint(s,field.cells.get(q).p,field.r);
  return !!v&&marker.every((c,i)=>c===field.base||v[i]===c);
}
const which=(t,c)=>t.flatMap((v,k)=>v===c?[k]:[]);
function conventional(samples,base){
  const groups=new Map();
  for(const t of samples){
    const [ink,points]=mode(by(t.patch,x=>x));
    if(ink===base||points.length*2<=t.patch.length||points.length===t.patch.length)continue;
    const mask=which(t.patch,ink),id=mask.join(',');
    if(!groups.has(id))groups.set(id,{mask,inks:new Set(),examples:[]});
    groups.get(id).inks.add(ink);
    groups.get(id).examples.push(t);
  }
  const options=[...groups.values()].sort((a,b)=>b.examples.length-a.examples.length);
  if(!options[0]||options[0].examples.length<2||options[0].examples.length===options[1]?.examples.length)return;
  return options[0];
}
function classify(patch,model){
  const {mask,inks}=model;
  const pigment=mask.map(i=>patch[i]);
  const used=new Set(pigment);
  if(used.size===1&&inks.has(pigment[0]))return [pigment[0],0];
  // A decorated instance can occlude part of the ordinary footprint.
  // Keep its identity only if exactly one body colour still occurs.
  const known=[...used].filter(c=>inks.has(c));
  if(known.length===1&&used.size===2&&!used.has(model.base))return [known[0],1];
}
function orient(s,field,flags){
  const {pitch,phases:[fixed,movable]}=field,d=(pitch-1)/2,r=d-1;
  if(!Number.isInteger(r)||r<1)return;
  const points=[...movable.sites.values()];
  const exterior=exteriorObjects(s,points,d);
  const outside=exterior.filter(t=>t.rectangular&&t.area>1);
  const samples=[],lookup=new Map();
  for(const p of points){
    const q=code(movable.locate(p)),patch=footprint(s,p,r);
    if(!patch)return;
    const t={p,q,patch,solid:new Set(patch).size===1};
    samples.push(t);
    lookup.set(q,t);
  }
  const blanks=samples.filter(t=>t.solid);
  if(!blanks.length)return;
  const [base,floor]=mode(by(blanks,t=>t.patch[0]));
  if(floor.length<2)return;
  const regular=conventional(samples,base);
  if(!regular)return;
  const {mask,inks}=regular;
  const model={map:movable,cells:lookup,pitch,r,mask,inks,base};
  const bodies=new Map(),unassigned=[];
  for(const t of samples){
    const type=classify(t.patch,model);
    if(type)bodies.set(t.q,type);
    else if(!t.solid)unassigned.push(t);
  }
  if(bodies.size<3||bodies.size>24)return;
  const paired=new Map(),stationary=new Map(),transforms=[];
  for(const items of by(unassigned,t=>t.patch.join()).values()){
    // A pair of identical, hollow insets is a hypothesis of entry
    // and exit. A single marked place needs an external colour match.
    const p=items[0].patch;
    if(items.length===2&&mask.some(i=>p[i]===base)&&mask.some(i=>p[i]!==base)){
      const [a,b]=items;
      if(!flags.noPairs){
        paired.set(a.q,b.q);paired.set(b.q,a.q);
      }
    }else if(items.length===1){
      const hue=[...new Set(p)].filter(c=>c!==base&&!inks.has(c)&&outside.some(t=>t.color===c));
      if(hue.length!==1)return;
      transforms.push({k:items[0].q,ink:hue[0]});
    }else return;
    for(const t of items)stationary.set(t.q,p);
  }
  if(transforms.length>1)return;
  const [paint]=transforms;
  const badges=outside.filter(t=>t.scale>2*pitch&&inks.has(t.color));
  const labels=new Set(badges.map(t=>t.color));
  const goal=paint?.ink??(inks.size>1&&labels.size===1?badges[0].color:null);
  if(paint)inks.add(paint.ink);
  const dirs=flags.cardinal?[]:movable.neighbours.slice();
  if(flags.cardinal||flags.allAxes){
    const [a,b]=movable.basis;
    const det=a[0]*b[1]-a[1]*b[0];
    const solve=([x,y])=>[(x*b[1]-y*b[0])/det,(a[0]*y-a[1]*x)/det];
    for(const p of fixed.sites.values()){
      const q=code(solve(vector(movable.origin,p)));
      lookup.set(q,{p,q,inactive:true});
    }
    for(const u of [[pitch,0],[0,pitch],[-pitch,0],[0,-pitch]])dirs.push(solve(u));
  }
  const law={dirs,rank:0,paired,goal:flags.noGoal?null:goal,paint:flags.noPaint?null:paint,
    shortOnly:!!flags.shortOnly};
  if(flags.contracts&&!flags.noGoal){
    const current=[...bodies.values()].map(t=>t[0]);
    const target=framedCounts(exterior,current,inks);
    if(target)law.population=target;
  }
  return {...model,bodies,stationary,fixed,law};
}
export function boardHypotheses(s,flags={}){
  const spaces=[];
  for(const f of interleavedBoards(s)){
    const hypothesis=orient(s,f,flags);
    if(hypothesis)spaces.push(hypothesis);
  }
  return spaces.sort((a,b)=>b.cells.size-a.cells.size||b.bodies.size-a.bodies.size);
}
export function occupancy(s,model){
  const {cells,stationary,base,r}=model;
  const bodies=new Map(),available=new Set();
  for(const [q,t]of cells){
    if(t.inactive)continue;
    const v=footprint(s,t.p,r);
    if(!v)return;
    const marker=stationary.get(q);
    if(marker){
      const uncovered=v.filter((c,k)=>marker[k]===base);
      if(uncovered.length&&new Set(uncovered).size===1&&!model.inks.has(uncovered[0])&&
        marker.every((c,i)=>c===base||v[i]===c)){
        if(uncovered[0]!==base)available.add(q);
        continue;
      }
    }
    const type=classify(v,model);
    if(type)bodies.set(q,type);
    else{
      const supports=marker??Array(v.length).fill(base);
      const free=v.filter((c,k)=>supports[k]===base);
      if(!free.length||new Set(free).size!==1)return;
      if(free[0]!==base)available.add(q);
    }
  }
  return {bodies,available};
}