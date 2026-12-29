// A refusal by the current planner leaves a choice among feasible
// experiments. Learn what can be expected of an untried command by
// transporting partial regularities within the observed component.
import {consultation} from './effect-families.mjs';
import {resolve} from './effect-council.mjs';
import {encoded} from './collections.mjs';

export const frontierCounts=()=>({asked:0,empty:0,connected:0,reachable:0,points:0,
  transitions:0,distinct:0,inferred:0,disputes:0,probed:0,selected:0,changed:0,
  travel:0,restores:0,confirmed:0,failed:0,paid:0,newState:0,same:0,loss:0,credited:0});
export function attributes(c,t){
  if(!c.p)return {control:c.d,kind:c.d===5?'operation':'movement',
    orientation:c.d<=2?'vertical':c.d<=4?'horizontal':'other',parity:c.d%2};
  const base={control:6,kind:'point'};
  if(!t)return base;
  const shape=t.a===t.b?'square':t.a>t.b?'wide':'tall';
  return {...base,color:t.color,shape:t.shape,pattern:t.kind,aspect:shape,
    count:Math.min(3,t.count),copies:Math.min(3,t.copies),edge:t.margin===0,
    solid:t.rectangular,embedded:!!t.container,enclosure:!!t.encloses?.length,
    touches:Math.min(3,t.neighbors?.size??0)};
}
// Keep a hypothesis per usable attribute. A missing attribute and an
// inconsistent outcome give no prediction. No negative is inferred
// from the absence of an observation.
export function responseParents(events,choices){
  const maps=new Map();
  for(const {traits,changed}of events){
    if(changed==null)continue;
    for(const [k,v]of Object.entries(traits)){
      if(v==null)continue;
      if(!maps.has(k))maps.set(k,new Map());
      const m=maps.get(k);
      if(m.has(v)&&m.get(v)!==changed)m.set(v,null);
      else m.set(v,changed);
    }
  }
  const groups=new Map();
  for(const [name,m]of maps){
    const outputs=choices.map(x=>m.get(x.traits[name])??null);
    if(outputs.every(t=>t==null))continue;
    const key=encoded(outputs);
    if(!groups.has(key))groups.set(key,{survey:outputs,task:outputs,names:[]});
    groups.get(key).names.push(name);
  }
  return [...groups.values()];
}
export function nominate(events,choices,remaining,stats,{probe=true,analog=true}={}){
  if(!choices.length)return;
  if(choices.length===1||!analog)return {index:0};
  const parents=responseParents(events,choices);
  stats.inferred+=parents.length;
  if(!parents.length)return {index:0};
  if(choices.some((_,i)=>parents.some(p=>p.task[i]===true)&&parents.some(p=>p.task[i]===false)))
    stats.disputes++;
  const ids=choices.map((_,i)=>i);
  const proposals=consultation(parents,{
    targets:[ids],remaining,reserve:1,
    probes:probe?choices.map((x,input)=>({cost:x.cost,input})):[],
    achieves:v=>v
  });
  if(proposals.best){
    stats.probed++;
    const {probe,gain,outcomes}=proposals.best;
    return {index:probe.input,gain,outcomes};
  }
  // When several worlds still want different actions, respect the
  // original order among the choices that tie under those worlds.
  const best=proposals.base.calls[0];
  const r=resolve([['response',best],...ids.map(i=>['order',[i]])]);
  return {index:r.choices[0]??0};
}
