// A public vocabulary of loose, enclosed and committed quantities.
// No colour dictionary, absolute scale, orientation or expected counts.
import {scan,inside} from '../../factors/scene.mjs';

function enclosure(t){
  return !t.rectangular&&t.a>2&&t.b>2&&t.area===2*(t.a+t.b-2)&&
    t.mask.every(([x,y])=>!x||!y||x===t.a-1||y===t.b-1);
}

export function inventory(frame,initial){
  const scene=scan(frame);
  const outer=scene.all.filter(t=>!t.bounded).sort((a,b)=>b.area-a.area);
  if(!outer.length||outer[1]?.area===outer[0].area)return {lack:'unfixed-background'};
  const fg=scene.objects.filter(t=>t.color!==outer[0].color);
  if(fg.length>48)return {lack:'segmentation-budget'};
  const vessels=fg.filter(enclosure);
  const parts=fg.filter(t=>!vessels.includes(t));
  if(!parts.length||parts.some(t=>!t.rectangular||t.color!==parts[0].color))
    return {lack:'unmatched-content'};
  const sizes=[...new Set(vessels.map(t=>t.a*t.b))].sort((a,b)=>a-b);
  if(sizes.length!==2)return {lack:'unresolved-containers'};
  const insideOf=t=>vessels.filter(r=>inside(t.bbox,r.bbox));
  const within=r=>parts.filter(t=>inside(t.bbox,r.bbox));
  const loose=parts.filter(t=>!insideOf(t).length);
  if(parts.some(t=>insideOf(t).length>1)||vessels.some(t=>within(t).length>1))
    return {lack:'overlap'};
  const unit=initial?.unit??loose[0]?.area;
  if(!unit||loose.some(t=>t.area!==unit))return {lack:'unidentified-unit'};
  const groups=sizes.map(size=>vessels.filter(t=>t.a*t.b===size));
  // Infer the recipient population from an initial contrast of full
  // and vacant shapes. Preserve the assignment when the contrast vanishes.
  const slot=initial?.slot??groups.findIndex(group=>group.every(r=>!within(r).length));
  if(slot<0||!initial&&groups.every(group=>group.every(r=>!within(r).length)))
    return {lack:'no-destination-contrast'};
  const held=groups[1-slot].filter(r=>within(r).length);
  if(held.some(r=>within(r)[0].area!==unit))return {lack:'uncertain-denomination'};
  const targets=groups[slot].map(r=>{
    const amount=within(r)[0]?.area??0;
    const state=!amount?'vacant':amount<unit?'partial':amount===unit?'paid':'different';
    const links=held.filter(p=>p.color===r.color).length;
    return {p:r.p,state,links};
  });
  if(targets.some(t=>t.links>1)||targets.length>8)return {lack:'unqualified-multiplicity'};
  const pending=targets.filter(t=>t.state==='vacant'||t.state==='partial');
  const vector=[loose.length,held.length,targets.filter(t=>t.state==='paid').length];
  const signature={unit,slot,positions:targets.map(t=>t.p)};
  if(initial&&JSON.stringify(signature)!==JSON.stringify(initial))return {lack:'reassigned-identity'};
  return {signature,vector,targets,pending};
}
