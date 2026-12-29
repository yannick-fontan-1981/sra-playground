// The material under an actor need not be a flat colour. Retain
// what it occupied relative to its silhouette. The newly revealed
// background and the surface before entry are distinct witnesses.
import {move,at,key} from './scene.mjs';
import {extendsEvidence} from './evidence-extension.mjs';
import {combineTranslations} from './translation-rules.mjs';

function add(map,p,value){
  if(value==null)return;
  const k=key(p);
  if(!map.has(k))map.set(k,new Set());
  map.get(k).add(value);
}
export function witness(s,n,c,past){
  const actor=past?.actor,v=past?.vector;
  if(!s||!n||!actor||!move(c.d)||!v||!v.some(Boolean)||
     n.w!==s.w||n.h!==s.h)return;
  const old=s.objects.find(t=>t.kind===actor.kind&&t.x===actor.x-v[0]&&t.y===actor.y-v[1]);
  if(!old||s.objects.some(t=>t.signature===actor.signature)||
     !n.objects.some(t=>t.signature===actor.signature)||n.objects.some(t=>t.signature===old.signature))return;
  const before=[old.x,old.y],after=[actor.x,actor.y];
  const mask=new Set(actor.mask.map(key)),from=[],to=[];
  for(const p of actor.mask){
    const left=at(p,v,-1),entered=at(p,v);
    if(!mask.has(key(left))){
      const [x,y]=at(before,p);
      from.push([p,n.rows[y]?.[x]]);
    }
    if(!mask.has(key(entered))){
      const [x,y]=at(after,p);
      to.push([p,s.rows[y]?.[x]]);
    }
  }
  if(!from.length||from.length!==to.length)return;
  return {from,to,d:c.d,vector:v,form:actor.kind,origin:old.signature,end:actor.signature,
    authority:!!past.authority};
}

export function comparable(w,actor,menu,{locations=true,departures=true,arrivals=true,
    consensus=false,turn=true}={}){
  const earlier=new Map(),later=new Map(),all=new Set(),rules=[];
  for(const t of w){
    if(t.form!==actor.kind)continue;
    if(arrivals)for(const [p,value]of t.to){
      if(value===actor.color)continue;
      add(earlier,p,value);all.add(value);
    }
    if(departures)for(const [p,value]of t.from){
      if(value===actor.color)continue;
      add(later,p,value);all.add(value);
    }
    rules.push({d:t.d,vector:t.vector,ground:'carrier',observed:true,examples:1});
  }
  if(!rules.length||!all.size)return [];
  const fits=(p,value)=>{
    if(!all.has(value))return false;
    if(!locations)return true;
    const a=earlier.get(key(p)),b=later.get(key(p));
    if(consensus&&a&&b)return a.has(value)&&b.has(value);
    return a?.has(value)||b?.has(value)||false;
  };
  const systems=combineTranslations(rules,menu,turn,t=>t,true);
  return systems.map(t=>({...t,materials:all,fits}));
}

export class SurfaceMemory{
  constructor(){this.boundary()}
  boundary(){this.samples=[];this.last=undefined}
  observe(s,n,c,past){
    if(!n||!move(c.d)){this.boundary();return}
    const t=witness(s,n,c,past);
    if(this.last&&this.last!==(t?.origin??past?.actor?.signature))this.boundary();
    if(t){
      this.last=t.end;this.samples.push(t);
      if(this.samples.length>24)this.samples.shift();
      return t;
    }
  }
  contexts(actor,menu,options){
    if(!actor||this.last!==actor.signature)return [];
    return comparable(this.samples,actor,menu,options);
  }
}

const parallel=(a,b)=>a.d===b.d&&key(a.vector)===key(b.vector);
function reads(ctx,p,v){
  return ctx.fits?ctx.fits(p,v):v===ctx.ground;
}
function explains(systems,w){
  let conflict=false;
  for(const ctx of systems){
    const rules=ctx.rules.filter(t=>t.d===w.d);
    if(!rules.length)continue;
    if(!rules.some(t=>parallel(t,w))){conflict=true;continue}
    if(w.to.every(([p,v])=>reads(ctx,p,v))&&w.from.every(([p,v])=>reads(ctx,p,v)))return true;
  }
  return conflict?false:undefined;
}
function* preserve(before,after){
  for(const ctx of before)for(const rule of ctx.rules)
    yield after.some(other=>other.materials.has(ctx.ground)&&
      other.rules.some(t=>parallel(t,rule)&&(!rule.observed||t.observed)));
}
export function consistentSupport(samples,known,other){
  return extendsEvidence(samples,known,other,explains,preserve);
}
