// Map a predicted spatial configuration to the common measurement
// dispute. Keep the part's index through rotation and translation.
import {requirements,verifyRequirements} from './witness-conditions.mjs';
import {movedFootprint} from './indirect-move.mjs';
import {refresh} from './intervention-field.mjs';
import {key} from './scene.mjs';

export const columns='predictions joint claims overlaps predicted readings compatible confirmed contradict uncertain partial covered created continued revealed unfinished';
export const proofCounts=()=>Object.fromEntries(columns.split(' ').map(k=>[k,0]));
export function patches(objects){
  return objects.map((t,role)=>({role,claims:t.mask.map(([x,y],part)=>({
    id:key([x+t.x,y+t.y]),part,value:t.color}))}));
}
export function forecastView(binding,place,pose,memory,mode){
  const actor=movedFootprint(binding.actor,place.split(',').map(Number));
  const plan=requirements(patches([actor,pose.body,pose.partner]),memory,mode);
  return {plan,actor,place};
}
export function projectedReading(scene,binding,projection){
  const {plan,actor,place}=projection;
  const verdict=verifyRequirements(plan,id=>{
    const [x,y]=id.split(',').map(Number);
    return scene.rows[y]?.[x];
  });
  if(verdict.status!=='compatible')return {verdict};
  const partial=!!verdict.skipped.get(0);
  let candidate=scene;
  if(partial){
    // A separate full participant of the same kind contradicts the
    // assignment. Keep every other condition of the original binding.
    if(scene.kinds.has(actor.kind))return {verdict:{status:'unresolved',reason:'identity'}};
    const kinds=new Map(scene.kinds);
    kinds.set(actor.kind,[actor]);
    candidate={...scene,kinds};
  }
  const next=refresh(candidate,binding);
  if(!next||key(next.actor.p)!==place)return {verdict:{status:'contradicted',reason:'binding'}};
  return {verdict,binding:next,partial};
}
export function registerPrediction(stats,{plan:{summary:s}}){
  stats.predictions++;
  if(s.overlaps)stats.joint++;
  for(const k of ['claims','overlaps','predicted'])stats[k]+=s[k];
}
export function registerReading(stats,{verdict:v,partial}){
  stats.readings++;
  if(v.status==='contradicted')stats.contradict++;
  if(v.status==='unresolved')stats.uncertain++;
  if(v.status!=='compatible')return;
  stats.compatible++;if(partial)stats.partial++;
  for(const k of ['confirmed','covered','created','continued','revealed'])stats[k]+=v[k];
}
