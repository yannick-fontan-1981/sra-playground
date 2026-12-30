// A target can be distinguished by an earlier event, even when the
// most recent action produced no change. Read where the target is now
// relative to that event, and what occupied the same place before it.
import {operand,succession} from './argument-memory.mjs';
import {key,taxicab,locus,vector,displacements} from './scene.mjs';
import {Relevance} from './predictive-relevance.mjs';

const tag=(out,prefix,features)=>{
  for(const [k,v]of Object.entries(features))if(v!=null)out[prefix+k]=v;
};
function witnesses(old,s){
  if(!old||old.w!==s.w||old.h!==s.h)return;
  const {gain,lost,pairs}=displacements(old,s);
  return {old,gain,lost,moved:pairs.map(t=>t.now)};
}
function anchor(out,group,p,t,points){
  if(!points.length)return;
  let distance=Infinity,u,tied=false;
  for(const v of points){
    const n=taxicab(p,v.p);
    if(n<distance){u=v;distance=n;tied=false}
    else if(n===distance)tied=true;
  }
  const f={distance,tied,near:distance<=u.scale};
  if(!tied){
    const d=vector(u.p,p);
    Object.assign(f,{offset:key(d),side:key(d.map(Math.sign)),aligned:d.includes(0),
      kind:u.kind,related:u.kind===t?.kind,similar:u.shape===t?.shape,
      same:u.color===t?.color,scaled:Math.ceil(distance/u.scale)});
  }else delete f.near;
  tag(out,group+'/',f);
}
export function context(s,c,previous,active,events){
  const v=operand(s,c);
  tag(v,'previous/',succession(s,previous,c));
  if(!c.p)return v;
  tag(v,'active/',succession(s,active,c));
  if(!events)return v;
  const p=c.p,t=locus(s,p),old=locus(events.old,p),was=events.old.label(p);
  v['old/ink']=was?.color;
  v['old/changed']=was?.color!==s.label(p)?.color;
  v['old/different']=old?.signature!==t?.signature;
  if(old){
    v['old/form']=old.shape;
    v['old/kind']=old.kind;
    v['old/became']=old.kind+'>'+t?.kind;
  }
  for(const name of ['gain','lost','moved'])anchor(v,name,p,t,events[name]);
  return v;
}
export const staticTerm=k=>!k.includes('/')||k.startsWith('previous/');
export const compact=v=>Object.fromEntries(Object.entries(v).filter(([k])=>staticTerm(k)));

export class ResponseContext{
  constructor(config){
    this.memory=new Relevance(config);
    this.interrupt();
  }
  interrupt(){
    this.active=undefined;this.previous=undefined;this.old=undefined;this.view=undefined;
  }
  frame(s){
    if(this.view?.scene!==s)this.view={scene:s,events:witnesses(this.old,s)};
    return this.view.events;
  }
  values(s,c){return context(s,c,this.previous,this.active,this.frame(s))}
  observe(s,c,changed,credit){
    if(!(c.d>0&&c.d<=6))return this.interrupt();
    if(c.p)this.memory.observe(this.values(s,c),!!(changed||credit));
    if(credit)return this.interrupt();
    this.previous=c;
    if(changed){this.old=s;this.active=c;this.view=undefined}
  }
  predict(s,commands,{temporal=true,joint=true}={}){
    const terms=commands.map(c=>this.values(s,c));
    let model=this.memory;
    if(!temporal){
      model=new Relevance(this.memory.config);
      for(const r of this.memory.rows)model.observe(compact(r.facts),r.yes);
    }
    return model.predict(temporal?terms:terms.map(compact),joint?{}:{mixed:0});
  }
}
