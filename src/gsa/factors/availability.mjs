// Occupancy can hide a persistent support. Observe its fate on departure.
// Store absence only when other sites still anchor the coordinate system.
import {key} from './scene.mjs';
import {sites} from './site-roles.mjs';
import {contract,siteId,useLimit} from './completion.mjs';

export function continuation(area,next){
  if(!next)return;
  return sites(next).find(b=>{
    if(area.space.size.join()!==b.space.size.join()||area.space.step.join()!==b.space.step.join())return false;
    let shared=0;
    for(const x of area.cells)if(b.hit(x.source)&&++shared>=area.cells.length/2)return true;
    return false;
  });
}
export function absent(h,n){
  const layer=continuation(h.area,n);
  if(layer)return !layer.hit(h.x.source);
}
const limited=(memory,form)=>{
  const r=form&&memory.get(form);
  return r&&r.yes>r.no;
};
export function restrict(memory,page,h,pool,laws,unexplained){
  let flags=0n;
  const selected=[];
  for(const x of h.area.cells){
    const hidden=x===h.x&&key(x.source)===page.standing?.address;
    const form=hidden?page.standing.form:x.pattern;
    if(!limited(memory,form)&&!unexplained?.has(x))continue;
    if(page.context){
      const when=memory.get(form)?.when??'enter';
      const {exhausted}=useLimit(pool,laws,siteId(x),{when,uses:memory.get(form)?.uses??1});
      if(hidden&&when==='enter')flags|=exhausted;
      selected.push(x);
      continue;
    }
    const bit=pool.bit('occupied/'+siteId(x));
    const condition=contract(laws,siteId(x));
    condition.exclude|=bit;
    condition.effects.push({set:bit});
    if(hidden)flags|=bit;
    selected.push(x);
  }
  return {flags,selected};
}
export function departure(memory,page,field,next,actual){
  const {cell,offer:h}=field;
  const prior=page.standing;
  page.standing=undefined;
  if(!actual)return;
  const old=key(h.x.source),now=key(actual);
  if(old===now){page.standing=prior;return}
  if(now===key(cell.source)&&cell.pattern)page.standing={address:now,form:cell.pattern};
  if(!prior?.form||prior.address!==old)return;
  const lost=absent(h,next);
  if(lost==null)return;
  const r=memory.get(prior.form)??{yes:0,no:0};
  r[lost?'yes':'no']++;
  if(page.context&&lost)r.when='leave';
  memory.set(prior.form,r);
  return {origin:h.x.source,lost,verified:r.yes,contradicted:r.no};
}
