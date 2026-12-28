// A visible mark may alternate between an inset on an ordinary support
// and an obstruction with that exact cut-out. A third site showing both
// attributes is a candidate control. The hypothesis makes two simultaneous
// predictions; a local response on the control alone does not suffice.
import {sites} from './site-roles.mjs';
import {contract,siteId} from './completion.mjs';

const includes=(cell,ink)=>cell.parts.some(p=>p.color===ink&&p.color!==cell.base);
const shared=(area,a,b)=>area.cells.filter(t=>includes(t,a)&&includes(t,b));
const key=(a,b)=>[a,b].sort((p,q)=>p-q).join('/');
export function exchanges(area,offered=new Set(),rejected=new Set()){
  const found=new Map(),contacts=area.cells.filter(x=>x.pattern);
  for(const item of contacts){
    const a=item.base;
    if(a===area.base||offered.has(a))continue;
    for(const aperture of item.parts){
      if(aperture.color===a)continue;
      for(const u of contacts){
        if(u.base!==area.base&&!offered.has(u.base))continue;
        for(const part of u.parts){
          const b=part.color;
          if(b===u.base||b===a||b===aperture.color||b===area.base||offered.has(b)||
             part.form!==aperture.form)continue;
          const id=key(a,b);
          if(found.has(id)||rejected.has(id))continue;
          const control=shared(area,a,b);
          if(!control.length)continue;
          const off=contacts.filter(x=>x.base===a&&x.parts.some(q=>q.form===aperture.form));
          const on=contacts.filter(x=>x.parts.some(q=>q.form===part.form&&q.color===b));
          if(on.some(x=>control.includes(x))||off.some(x=>control.includes(x)))continue;
          found.set(id,{id,control,off,on,a,b,form:part.form});
        }
      }
    }
  }
  return [...found.values()];
}
export function install(pool,laws,proposal){
  const bit=pool.bit('opposite/'+proposal.id);
  for(const c of proposal.control)contract(laws,siteId(c)).effects.push({flip:bit});
  for(const c of proposal.off)contract(laws,siteId(c)).require|=bit;
  for(const c of proposal.on)contract(laws,siteId(c)).exclude|=bit;
  for(const c of proposal.closed??[])contract(laws,siteId(c)).blocked=true;
  return bit;
}
export function result(proposal,next){
  const points=sites(next);
  const find=x=>points.map(y=>y.hit(x.source)).find(c=>c&&c.t.a===x.t.a&&c.t.b===x.t.b);
  const revealed=proposal.off.map(find).filter(Boolean);
  const covered=proposal.on.map(find).filter(Boolean);
  if(!revealed.length||!covered.length)return;
  return revealed.every(c=>c.base!==proposal.a&&c.parts.some(p=>p.color===proposal.a&&p.form===proposal.form))&&
    covered.every(c=>c.base===proposal.b&&c.parts.some(p=>p.form===proposal.form));
}

// Treat each aperture as a separate prediction. An occlusion says nothing
// about the status of its neighbour, even if the two share a visual form.
const address=x=>x.source.join(',');
export const accessKey=r=>[r.id,...r.control.map(address).sort()].join('|');
export function partition(r,find){
  const out={on:[],off:[],kept:[],closed:[],unknown:[]};
  for(const [cells,hue,open] of [[r.on,r.b,true],[r.off,r.a,false]])for(const x of cells){
    const t=find(x),parts=t?.parts?.filter(p=>p.form===r.form)??[];
    if(!parts.length){out.unknown.push(x);continue}
    const now=t.base!==hue&&parts.some(p=>p.color===hue);
    if(!now&&t.base!==hue){out.unknown.push(x);continue}
    out[open?now?'kept':'on':now?'off':'closed'].push(x);
  }
  return out;
}
export function observePartition(r,next,history){
  const layouts=sites(next);
  const pending=partition(r,x=>layouts.map(a=>a.hit(x.source)).find(c=>c&&c.t.a===x.t.a&&c.t.b===x.t.b));
  if(!pending.on.length&&!pending.off.length)return;
  const confirmed=new Set(pending.on.concat(pending.off).map(address));
  const unchanged=new Set(pending.kept.concat(pending.closed).map(address));
  const prior=history.get(accessKey(r));
  for(const x of pending.unknown){
    const id=address(x);
    if(prior?.unchanged.has(id))unchanged.add(id);
    else if(prior?.confirmed.has(id))confirmed.add(id);
  }
  history.set(accessKey(r),{confirmed,unchanged});
  return pending;
}
export function selective(r,history){
  const prior=history?.get(accessKey(r));
  if(!prior?.unchanged.size)return r;
  const changed=x=>!prior.unchanged.has(address(x));
  return {...r,on:r.on.filter(changed),off:r.off.filter(changed),
    closed:r.off.filter(x=>!changed(x)),kept:r.on.filter(x=>!changed(x)),whole:r};
}
