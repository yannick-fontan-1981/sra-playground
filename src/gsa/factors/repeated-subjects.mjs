// Sampling the same composite at several origins is different from
// observing several independent objects with analogous appearances.
// Group by component identity in this observation alone.
import {markedPlaces} from './instrument-discovery.mjs';
import {by} from './scene.mjs';

export function repeatedSubjects(scene,binding,field){
  const actor=binding.actor;
  const candidates=markedPlaces(field,binding.field.color,new Set());
  const identities=t=>{
    const [x,y]=field.items.get(t.id).p;
    const objects=new Set();
    for(const [i,j]of actor.mask){
      const u=scene.label([x+i+actor.x-actor.p[0],y+j+actor.y-actor.p[1]]);
      if(!u?.bounded)return;
      objects.add(u.i);
    }
    if(objects.size>1)return [...objects].sort((a,b)=>a-b).join(',');
  };
  const grouped=new Set();
  for(const [signature,items] of by(candidates,identities)){
    if(signature&&items.length>1)for(const t of items)grouped.add(t.id);
  }
  return grouped;
}
