import {orient,form} from './orbits.mjs';
// Independent observations of a setting, its carrier and a receiver.
// Keep the competing interpretations when an intervention is not isolated.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function relationRecord(carrier,trigger,display,receiver,{before,after,accepted,ref,context}={}){
  if([carrier,trigger,display,receiver].some(t=>t==null)||!ref)return;
  return {actor:carrier,site:trigger,source:display,target:receiver,before,after,accepted,ref,context,
    remote:!same(trigger,display),changed:before!=null&&after!=null?before!==after:null};
}
export function separateRoles(rows,now){
  const candidates=rows.filter(t=>t.ref!==now.ref&&t.context===now.context&&t.target===now.target&&
    t.before===now.before&&t.site===now.site&&t.after!=null&&now.after!=null);
  const comparisons=[];
  for(const t of candidates){
    const changed=['actor','source'].filter(k=>t[k]!==now[k]);
    if(changed.length===1)comparisons.push({key:changed[0],independent:t.after!==now.after,witness:t.ref});
  }
  return comparisons;
}

export function encounter(before,after,site,oldReading,newReading,ref){
  const start=before===site,end=after===site;
  const phase=before==null?(end?'initial':'absent'):after==null?'unknown':
    start?end?'stay':'depart':end?'enter':'away';
  const effect=oldReading==null||newReading==null?null:oldReading!==newReading;
  return {site,phase,effect,ref,before,after};
}
export function dateTrigger(history){
  const possible=new Set(['enter','stay','depart','occupancy','never']);
  const phases=new Set(),approaches=new Set();
  for(const t of history){
    if(t.effect==null||['unknown','initial','absent'].includes(t.phase))continue;
    if(t.phase==='enter')approaches.add(t.before);
    phases.add(t.phase);
    for(const hypothesis of possible){
      const fires=hypothesis===t.phase||hypothesis==='occupancy'&&['enter','stay'].includes(t.phase);
      if(fires!==t.effect)possible.delete(hypothesis);
    }
  }
  return {possible:[...possible],approaches:approaches.size,phases:[...phases],
    tested:phases.has('enter')&&phases.has('depart')&&phases.has('stay')};
}

// Rotation and scale are kept as operations, even after a recognizer has
// identified one unlabelled shape. Retain the inverse to test exact credit.
const pattern=form;
const turn=v=>({...orient(v,3),scale:v.scale});
export function visualDifference(held,required){
  if(!held?.tokens||!required?.tokens||held.scale<=0||required.scale<=0)return;
  const poses=[];
  let p=held;
  for(let i=0;i<4;i++){
    if(pattern(p)===pattern(required))poses.push({turns:i,undo:(4-i)%4});
    p=turn(p);
  }
  return {poses,ratio:[required.scale,held.scale],strict:poses.some(t=>t.turns===0),
    scale:held.scale===required.scale,compatible:!!poses.length};
}
export function creditContrast(observations,trial){
  const result=[];
  if(trial.accepted==null||!trial.difference?.compatible)return result;
  for(const old of observations){
    if(old.ref===trial.ref||old.accepted==null||!old.difference?.compatible||
      old.context!==trial.context||old.target!==trial.target)continue;
    const a=old.difference,b=trial.difference;
    const axes=[...!same(a.poses,b.poses)?['turn']:[],...a.ratio[0]*b.ratio[1]!==a.ratio[1]*b.ratio[0]?['size']:[]];
    if(axes.length===1)result.push({feature:axes[0],sensitive:old.accepted!==trial.accepted,ref:old.ref});
  }
  return result;
}

export function creditState(old,reading){
  if(reading.visible!==true||typeof reading.accepted!=='boolean')return old?{...old,visible:false}:undefined;
  if(old?.ref===reading.ref)return old;
  const independent=old?.accepted&&old.setting!==reading.setting&&reading.agent!=null&&reading.agent!==reading.site;
  return {...reading,maintained:!!(independent&&reading.accepted),
    reopened:!!(old?.accepted&&!reading.accepted),previous:old?.ref};
}
export function pendingTargets(required,ledger,strict=true){
  return required.filter(k=>{
    const t=ledger.get(k);
    return !(t?.accepted&&t.visible&&(!strict||t.maintained));
  });
}

export function rememberedNeed(id,record,places){
  if(record?.last==null||id==null)return;
  const alternatives=[...new Set(places)];
  return {id,ref:record.last,alternatives,inspected:[],resolved:false};
}
export function inspectNeed(need,inspections,remaining,blocked=Infinity){
  const cost=t=>t.out+t.back+t.test;
  const possible=inspections.filter(t=>need.alternatives.includes(t.site)&&!need.inspected.includes(t.site)&&
    t.out>=0&&t.back>=0&&t.test>=0&&cost(t)<=remaining&&Number.isFinite(cost(t))&&cost(t)<blocked);
  const ranked=possible.map(t=>({...t,total:cost(t),value:t.information/(1+cost(t))})).sort((a,b)=>b.value-a.value);
  return {choice:ranked[0],exhausted:!!need.alternatives.length&&need.alternatives.every(p=>need.inspected.includes(p))};
}

export function alternativesAt(need,overlap,seen){
  if(!need)return [];
  if(seen===true)return ['visible'];
  const states=['obscured'];
  if(overlap!==true)states.push('frame');
  if(overlap!==false)states.push('obsolete');
  return states;
}
export function clarifyReference(hypotheses,views,remaining){
  const trials=[];
  for(const v of views){
    if(v.back==null||v.out==null||v.back+v.out>remaining||Math.min(v.back,v.out)<0)continue;
    const groups=new Map();let unknown=0;
    for(const h of hypotheses){
      const x=v.expected[h];
      if(x==null)unknown++;
      else groups.set(x,1+(groups.get(x)??0));
    }
    const gain=hypotheses.length-unknown-Math.max(0,...groups.values());
    if(gain>0)trials.push({site:v.site,cost:v.out+v.back,gain});
  }
  return trials.sort((a,b)=>b.gain-a.gain||a.cost-b.cost)[0];
}
