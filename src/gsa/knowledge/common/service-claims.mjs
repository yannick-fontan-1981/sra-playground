// A contradiction excludes an implication only while its other premises
// hold. All surviving meanings stay available. No true cause is supplied.
import {directAccount} from '../atlas/direct.mjs';
export function exclude(modes,conflicts,cost,provenance){
  const variants=[...new Set(conflicts.filter(t=>modes.includes(t)))];
  if(!variants.length)return {live:modes.slice(),excluded:[]};
  if(cost.available<5||!cost.assess(1,2*modes.length+variants.length))return;
  const q=cost.q??directAccount({limit:1});
  // Local terms. Witness and condition are distinct independent premises.
  const hold=[0,1],rule=i=>2+2*i,implied=i=>rule(i)+1;
  const a=q.ask('inference.rejected',{
    'inference.implications':modes.map((_,i)=>[implied(i),...hold,rule(i)]),
    'inference.excluded':modes.flatMap((t,i)=>variants.includes(t)?[implied(i)]:[]),
    'inference.premises':hold
  },provenance).value;
  if(!a)return;
  return {live:modes.filter((_,i)=>!a.includes(rule(i))),excluded:modes.filter((_,i)=>a.includes(rule(i)))};
}
