// A place needed now can be needed again, by a different role. Keep
// the deadline and the role. A reservation is not a permanent obstacle.
// Locations are arbitrary symbolic resources and can be composite.
import {encoded,sameEncoding,sameMembers} from './collections.mjs';

export function laterUses(layers){
  const next=new Map(),rows=Array(layers.length);
  for(let i=layers.length-1;i>=0;i--){
    // Parallel uses cannot satisfy the requirement of a later use.
    rows[i]=layers[i].map(({site,role})=>({site,role,next:next.get(encoded(site))}));
    const together=new Map();
    for(const {site,role} of layers[i]){
      const id=encoded(site);
      if(!together.has(id))together.set(id,{at:i,roles:[]});
      together.get(id).roles.push(role);
    }
    for(const [id,v]of together)next.set(id,v);
  }
  return rows;
}
export function itineraryUses([actor,places],future){
  let preparations=0;
  const transfers=[];
  const layers=future.map(([to,items],at)=>{
    const old=new Set(places.map(encoded)),next=new Set(items.map(encoded));
    const departing=places.filter(t=>!next.has(encoded(t)));
    const arriving=items.filter(t=>!old.has(encoded(t)));
    const moved=departing.length||arriving.length;
    if(moved){
      transfers.push({at,support:actor,departing,arriving,approach:preparations});
      preparations=0;
    }else preparations++;
    const roles=[{site:to,role:'access'}];
    if(moved)roles.push({site:actor,role:'support'},
      ...departing.map(site=>({site,role:'source'})),...arriving.map(site=>({site,role:'receiver'})));
    actor=to;places=items;
    return roles;
  });
  const needs=laterUses(layers);
  const reused=needs.flat().filter(t=>t.next);
  return {length:future.length,transfers:transfers.length,walks:future.length-transfers.length,
    first:transfers[0],shared:reused.length,switches:reused.filter(t=>t.next.roles.some(r=>r!==t.role)).length,
    requiredAgain:needs[0]?.filter(t=>t.next)??[]};
}
// Rechecking a start is necessary but insufficient. An unchanged picture
// may still allow a different transition after several preparations.
export function resumption(expected,live,remaining){
  if(!expected?.commands?.length||!expected.future?.length)return;
  const resources=(a,b)=>a&&b&&sameMembers(a.map(encoded),b.map(encoded));
  const checks={control:sameEncoding(expected.actor,live.actor),
    stock:resources(expected.objects,live.objects),goals:resources(expected.aim,live.aim),
    roles:sameEncoding(expected.witness,live.witness)&&sameEncoding(expected.pattern,live.pattern),
    budget:expected.commands.length<=remaining};
  const eligible=Object.values(checks).every(Boolean);
  const review={checks,eligible,attempted:false,verified:false};
  const verify=future=>{
    review.attempted=true;
    const failed=future.findIndex(([actor,items],i)=>{
      const later=expected.future[i];
      return !later||!sameEncoding(actor,later[0])||!resources(later[1],items);
    });
    if(failed>=0)review.mismatch=failed;
    review.verified=eligible&&failed<0&&future.length===expected.future.length&&
      future.length===expected.commands.length;
    return review.verified;
  };
  return {review,verify,commands:eligible?expected.commands:undefined};
}
