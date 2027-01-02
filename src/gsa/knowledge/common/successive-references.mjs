// An exact agreement at one address does not settle the obligations at
// the other addresses. Restore a request only from a still visible witness.
import {midpoint,key} from '../../factors/scene.mjs';
import {sample} from './scaled-observations.mjs';

const same=(a,b)=>a?.length===b.length&&b.every((v,i)=>v===a[i]);

export function alternatives(x,g,options){
  const more=x.more;
  if(!x.bar?.segmented||!more?.length||options.oneReference||!g.spend('links',more.length*2))return;
  const pending=new Map();
  for(const {location,example}of more){
    const i=key(location);
    if(!x.sites.has(i)||i===key(x.location)||example.step!==x.example.step)continue;
    if(pending.has(i))pending.set(i,null);
    else pending.set(i,{location,example});
  }
  for(const [id,p]of pending){
    if(!p)pending.delete(id);
    else Object.assign(x.sites.get(id),{distinct:false,token:null});
  }
  if(!pending.size)return;
  x.deferred=pending;
  return [...pending.keys()];
}

export function revisit(x,scene,arrived,g){
  if(!x.deferred||!arrived)return;
  if(x.covered){
    const {example,location}=x.covered;
    const seen=sample(scene,example,g);
    if(!seen)return {at:location,status:'unavailable'};
    delete x.covered;
    if(same(seen,example.values)){
      x.interventions.rejected='persistent-reference';
      delete x.interventions.pending;
      return {at:location,status:'unchanged'};
    }
    return {at:location,status:'changed-after-departure'};
  }
  if(x.projection?.transition?.kind!=='complete'||key(x.pose)!==key(x.location)||
    !same(x.report.readings,x.report.requirements)||!g.spend('links',x.deferred.size))return;
  for(const [id,t]of x.deferred){
    const seen=sample(scene,t.example,g);
    if(!same(seen,t.example.values))continue;
    x.deferred.delete(id);
    const at=x.location;
    x.covered={location:at,example:x.example};
    x.example=t.example;x.location=t.location;
    x.report.requirements=t.example.values;
    x.report.witnesses=[midpoint(t.example.box),midpoint(x.reading.box)];
    x.report.maintain=true;
    delete x.interventions.paths;
    return {at,status:'covered',next:x.location,remaining:x.deferred.size};
  }
}
