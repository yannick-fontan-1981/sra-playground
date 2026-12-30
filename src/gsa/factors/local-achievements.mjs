// A local achievement can be worth repeating before a level is won.
// Infer the cohort and operation from this episode. Do not mistake
// occlusion, a moving copy or a global change for a substance consumed.
import {move,unit,key,at,vector,taxicab,displacements,locus} from './scene.mjs';
import {opKey} from './effects.mjs';

export const cohortLimits=Object.freeze({groups:64,members:48,hypotheses:64,depth:32,states:256});
const aspects=['kind','shape','color'];
const code=(axis,t)=>axis+'/'+t[axis];
const units=(s,axis,value)=>axis==='kind'?(s.kinds.get(value)??[]):
  axis==='shape'?(s.shapes.get(value)??[]):(s.inks.get(value)??[]).filter(t=>t.bounded);
const visible=(s,t)=>s.kinds.get(t.kind)?.some(u=>u.signature===t.signature);
const intersects=(a,b)=>a.x<=b.r&&a.r>=b.x&&a.y<=b.s&&a.s>=b.y;
const standing=(s,target,carrier)=>(s.kinds.get(carrier)??[]).some(actor=>intersects(actor,target));

function linked(s,c,t,pairs){
  if(c.p){
    if(locus(s,c.p)?.i!==t.i&&s.label(c.p)?.i!==t.i)return;
    return {mode:'point',offset:vector(t.p,c.p)};
  }
  if(!move(c.d))return;
  const axis=+!!unit[c.d][1];
  const moved=pairs.filter(p=>p.old.i!==t.i&&!p.d[1-axis]&&p.d[axis]&&intersects(p.now,t)&&
    !intersects(p.old,t)&&p.old.kind!==t.kind);
  if(moved.length!==1)return;
  const {old,now,d}=moved[0],rate=taxicab(now.p,old.p);
  return {mode:'entry',carrier:now.kind,rate,offset:vector(t.p,now.p),axis,
    sign:Math.sign(d[axis]*unit[c.d][axis])};
}
function sameCause(a,b){
  return a.mode===b.mode&&a.carrier===b.carrier&&a.rate===b.rate&&key(a.offset)===key(b.offset);
}

export function changesAt(s,c,n,delta=displacements(s,n)){
  const readings=new Map();
  for(const t of delta.lost){
    const cause=linked(s,c,t,delta.pairs);
    for(const axis of aspects){
      const id=code(axis,t);
      const existing=readings.get(id);
      if(existing){existing.several=true;continue}
      if(readings.size>=cohortLimits.groups)continue;
      const earlier=units(s,axis,t[axis]),later=units(n,axis,t[axis]);
      if(earlier.length>cohortLimits.members||earlier.length<=later.length)continue;
      // The class itself must have become smaller. A change to one
      // member's geometry need not remove it from a broader class.
      readings.set(id,{axis,id,value:t[axis],target:t,cause,
        remaining:later.length,several:earlier.length!==later.length+1||
          later.some(x=>!visible(s,x))});
    }
  }
  return readings;
}

function settle(record,n){
  const wait=[];
  for(const mark of record.pending){
    if(visible(n,mark)){record.returns++;mark.recovered=true}
    else if(standing(n,mark,record.cause.carrier))wait.push(mark);
    else record.confirmed++;
  }
  record.pending=wait;
}

export const memberCounts=()=>({observed:0,changed:0,linked:0,multiple:0,remote:0,learned:0,capacity:0,
  disputed:0,recovered:0,occluded:0,developed:0,unsupported:0,eligible:0});
export class LocalAchievements{
  constructor(stats=memberCounts()){this.stats=stats;this.clear()}
  clear(){this.book=new Map();this.turn=0}
  update(s,c,n,delta){
    if(!n){this.clear();return}
    this.turn++;this.stats.observed++;
    const d=delta??displacements(s,n);
    for(const r of this.book.values()){
      if(!r.cause)continue;
      const before=r.returns;
      settle(r,n);
      for(const q of r.sites.values()){
        if(!q.recovered&&visible(n,q)){
          r.returns++;q.recovered=true;
        }
      }
      if(r.returns>before)this.stats.recovered++;
    }
    const changes=changesAt(s,c,n,d);
    for(const reading of changes.values()){
      this.stats.changed++;
      const {id,axis,value,target:t,cause,several,remaining}=reading;
      if(!this.book.has(id)){
        if(!remaining)continue;
        if(this.book.size>=cohortLimits.hypotheses){this.stats.capacity++;continue}
        this.book.set(id,{id,axis,value,confirmed:0,pending:[],sites:new Map(),kinds:new Set(),
          remote:0,returns:0,other:0});
      }
      const r=this.book.get(id);
      if(!cause||several){
        r.remote++;
        if(several)this.stats.multiple++;else this.stats.remote++;
        continue;
      }
      if(r.cause&&!sameCause(r.cause,cause)){r.other++;this.stats.disputed++;continue}
      const site=key(t.p);
      if(r.sites.has(site)||r.sites.size>=cohortLimits.members)continue;
      this.stats.linked++;
      if(!r.cause){r.cause=cause;this.stats.learned++}
      const mark={kind:t.kind,signature:t.signature,x:t.x,y:t.y,r:t.r,s:t.s,at:this.turn};
      r.kinds.add(t.kind);r.sites.set(site,mark);
      if(cause.mode==='entry'&&standing(n,mark,cause.carrier)){
        r.pending.push(mark);this.stats.occluded++;
      }else r.confirmed++;
    }
  }
  *demands(s,{minimum=2,remote=true,flexible=true,immediate=false}={}){
    for(const r of this.book.values()){
      if(!r.cause||r.returns||r.other||remote&&r.remote)continue;
      if(r.axis!=='kind'&&(!flexible||r.kinds.size<2))continue;
      const established=immediate?r.sites.size:r.confirmed;
      if(established<minimum)continue;
      const members=units(s,r.axis,r.value);
      if(!members.length||members.length>cohortLimits.members)continue;
      this.stats.developed++;
      for(const t of members){
        if(r.sites.has(key(t.p)))continue;
        const p=at(t.p,r.cause.offset);
        if(!s.label(p))continue;
        if(r.cause.mode==='point'&&s.label(p).i!==t.i&&locus(s,p)?.i!==t.i)continue;
        this.stats.eligible++;
        yield {rule:r,recipient:t,target:p,established,remaining:members.length,
          previous:[...r.sites.values()].map(q=>q.at)};
      }
    }
  }
}

export function directAddress(s,menu,d){
  const a=d.rule.cause;
  if(a.mode==='point')return menu.includes(6)?{d:6,p:d.target}:undefined;
  const choices=s.kinds.get(a.carrier);
  if(choices?.length!==1)return;
  const origin=choices[0].p;
  return menu.filter(move).map(d=>({d})).find(c=>{
    const axis=+!!unit[c.d][1],step=(axis===a.axis?a.sign:1)*a.rate;
    return key(at(origin,unit[c.d],step))===key(d.target);
  });
}
export function localOffers(s,menu,memory,options){
  const acts=new Map();
  for(const d of memory.demands(s,options)){
    const command=directAddress(s,menu,d);
    if(!command){memory.stats.unsupported++;continue}
    const k=opKey(command);
    if(!acts.has(k))acts.set(k,{command,demands:[]});
    acts.get(k).demands.push(d);
  }
  return acts;
}
