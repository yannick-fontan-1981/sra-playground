// A previously inseparable part of a choice reappears on its own.
// Treat its extent as a possible writing unit, never as a constant of
// the world. Demand agreement of the shape, role bindings, multiplicity,
// the old inventory and the new one before studying this partition.
import {roleKey as key} from './glyph-keys.mjs';
import {decompose} from './glyph-parts.mjs';

const low=(t,i)=>i?t.u:t.l;
const span=(t,i)=>(i?t.b:t.r)+1-low(t,i);
function subtract(bag,subset){
  const rest=bag.slice();
  for(const t of subset){
    const k=key(t),i=rest.findIndex(v=>key(v)===k);
    if(i<0)return;
    rest.splice(i,1);
  }
  return rest;
}
export function partitionMark(t,{axis,pitch}){
  if(![0,1].includes(axis)||!Number.isSafeInteger(pitch)||pitch<1)return;
  const n=span(t,axis)/pitch;
  if(!Number.isSafeInteger(n)||n<2)return;
  const groups=Array.from({length:n},()=>[]);
  for(const p of t.points)groups[Math.floor((p[axis]-low(t,axis))/pitch)].push(p);
  const marks=[];
  for(const points of groups){
    const g=decompose(points);
    if(!g)return;
    const [l,u]=g.origin,r=l+g.patch.a*g.scale-1,b=u+g.patch.b*g.scale-1;
    if(span({l,r,u,b},axis)!==pitch)return;
    marks.push({l,u,r,b,points,form:g.shape,roles:g.slots.map(s=>s.address),
      origin:{form:t.form,roles:t.roles,offset:[l-t.l,u-t.u],axis,pitch}});
  }
  return marks;
}

export function separation(selected,before,after){
  const added=subtract(after,before);
  if(!added?.length||subtract(selected,added))return;
  const candidates=new Map();
  for(const signal of added)for(const axis of [0,1]){
    const pitch=span(signal,axis),id=[axis,pitch].join('/');
    if(candidates.has(id))continue;
    const pieces=selected.flatMap(t=>partitionMark(t,{axis,pitch})??[t]);
    const anchor=pieces.find(u=>u.origin&&key(u)===key(signal));
    if(!anchor||!subtract(pieces,added))continue;
    candidates.set(id,{axis,pitch,example:{whole:anchor.origin.form,
      offset:anchor.origin.offset,part:signal.form,roles:signal.roles}});
  }
  if(candidates.size===1)return candidates.values().next().value;
}

export function separate(g,rule){
  if(!g)return;
  const unpack=group=>group.flatMap(t=>partitionMark(t,rule)??[t]);
  return {...g,choices:g.choices.map(line=>line.map(unpack))};
}
