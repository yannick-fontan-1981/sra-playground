// From one conserved, non-actor displacement construct competing
// accounts. Positions are allowed in the current map, never in a law.
// A motion is not declared controlled merely because its timing fits.
import {key,at,unit,vector,taxicab} from './scene.mjs';
import {mapEdits} from './marks.mjs';
import {offset} from './couplings.mjs';
import {background} from './motion-residual.mjs';
import {readDisplacement} from './role-bearer.mjs';

const axes=([x,y],[u,v])=>[x*u+y*v||0,u*y-v*x||0];
const footprint=points=>points.map(key).sort().join(';');
const holds=(points,x)=>points.some(p=>p[0]===x[0]&&p[1]===x[1]);
const mechanisms=['stationary','drift','parallel','contingent','chain'];
export const motionBounds=Object.freeze({groups:6,maxCopies:16,results:32});
const stamp=(p,q)=>footprint(p)+'>'+footprint(q);
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];

export function displacementAccounts(m,q,trial){
  if(!trial||!q||m.cells.length!==q.cells.length||m.stride!==q.stride||
    !same(m.phase,q.phase)||!readDisplacement(trial,q)?.step)return [];
  const {p,d,to}=trial,v=unit[d],group=new Map();
  for(const f of mapEdits(m,q,{d}).fields){
    if(f.before.length!==1||f.count>motionBounds.maxCopies||
      f.count>1&&f.n===m.stride**2)continue;
    const occupied=m.signs.get(f.tag).map(t=>t.p);
    const after=q.signs.get(f.tag).map(t=>t.p);
    if(holds(occupied,p)||holds(after,to))continue;
    const a=f.before[0].p,b=f.after[0].p;
    const code=stamp(occupied,after);
    const existing=group.get(code);
    if(existing){existing.tags.push(f.tag);existing.mass+=f.n;continue}
    const delta=vector(a,b);
    let h=axes(vector(p,a),v),k=axes(vector(p,b),v),relay=false;
    // Detect propagation through indistinguishable partners. The
    // apparent last displacement can span a variable number of them.
    if(taxicab(p,a)===1&&taxicab(a,b)>1){
      const n=taxicab(a,b),step=delta.map(t=>t/n);
      if(step.every(Number.isInteger)&&n<=occupied.length&&
        Array.from({length:n-1},(_,i)=>at(a,step,i+1)).every(t=>holds(occupied,t))){
        k=axes(vector(p,at(a,step)),v);relay=true;
      }
    }
    const relative=axes(delta,v);
    group.set(code,{tags:[f.tag],h,k,relative,delta,relay,copies:f.count,mass:f.n});
  }
  return [...group.values()].sort((a,b)=>
    Number(taxicab(b.h,[0,0])===1)-Number(taxicab(a.h,[0,0])===1)||b.mass/b.copies-a.mass/a.copies);
}

export function locations(m,account){
  const sets=account.tags.map(t=>m.signs.get(t)).filter(a=>a?.length===account.copies);
  if(!sets.length)return;
  const positions=sets[0].map(t=>t.p);
  if(sets.length>1&&sets.slice(1).some(list=>list.some(t=>!holds(positions,t.p))))return;
  return positions;
}
export function projectAccount(m,subject,places,trial){
  const {p,d}=trial,v=unit[d];
  const source=at(p,offset(subject.h,v)),target=at(p,offset(subject.k,v));
  const now=footprint(places);
  function impact(chain){
    if(!holds(places,source))return now;
    let to=target;
    if(same(source,to))return now;
    if(chain){
      const step=vector(source,target);
      while(holds(places,to))to=at(to,step);
    }
    if(!m.at(to)||holds(places,to))return now;
    return footprint(places.map(j=>same(j,source)?to:j));
  }
  const travel=u=>{
    const moved=places.map(x=>at(x,u));
    return moved.every(t=>m.at(t))?footprint(moved):now;
  };
  return {stationary:now,...subject.delta&&{drift:travel(subject.delta)},parallel:travel(offset(subject.relative,v)),
    contingent:impact(false),chain:impact(true)};
}
function records(subject){
  const active=mechanisms.filter(k=>subject.history.every(x=>x.includes(k)));
  return active.length?active:mechanisms;
}
function one(predictions,active){
  const s=new Set(active.map(k=>predictions[k]));
  return s.size===1?[...s][0]:undefined;
}
export function envision(m,subject,trial){
  const places=locations(m,subject);
  if(!places||holds(places,trial.p))return;
  const predictions=projectAccount(m,subject,places,trial);
  const active=records(subject).filter(k=>Object.hasOwn(predictions,k));
  const votes=one(predictions,active);
  return {id:subject.id,active,predictions,votes};
}
export class MotionAccounts{
  constructor(){
    this.subjects=[];this.serial=0;
  }
  anticipate(m,trial){
    return trial?this.subjects.map(s=>envision(m,s,trial)).filter(Boolean):[];
  }
  receive(m,q,trial,questions){
    const read=readDisplacement(trial,q);
    const result={step:!!read?.step,stale:0,measurements:[],born:[],limited:0};
    if(!read?.step||m.cells.length!==q.cells.length||m.stride!==q.stride||!same(m.phase,q.phase))return result;
    for(const x of questions){
      const s=this.subjects.find(t=>t.id===x.id);
      if(!s)throw Error('Expired motion account');
      const after=locations(q,s);
      if(!after||holds(after,trial.to)){result.stale++;continue}
      const actual=footprint(after);
      const compatible=mechanisms.filter(k=>x.predictions[k]===actual);
      const retained=x.active.filter(k=>compatible.includes(k));
      const r={id:x.id,actual,compatible,retained};
      if(retained.length&&retained.length<x.active.length)r.narrowed=true;
      if(new Set(Object.values(x.predictions)).size>1){
        if(!retained.length){
          s.history=[];s.resets++;r.contradiction=true;
        }
        if(compatible.length){
          s.history.push(compatible);
          if(s.history.length>motionBounds.results)s.history.shift();
        }
      }
      result.measurements.push(r);
    }
    const candidates=displacementAccounts(m,q,trial);
    for(const a of candidates){
      if(this.subjects.some(s=>s.tags.some(tag=>a.tags.includes(tag))))continue;
      // A translation of the entire reference frame can displace
      // distinct emblems at once without a contact with any of them.
      if(background(m,q,a.delta,[trial.p,trial.to]).consistent)continue;
      if(this.subjects.length>=motionBounds.groups){result.limited++;continue}
      const id=++this.serial;
      this.subjects.push({...a,id,history:[],resets:0});
      result.born.push({id,h:a.h,k:a.k,copies:a.copies,relay:a.relay});
    }
    return result;
  }
}
