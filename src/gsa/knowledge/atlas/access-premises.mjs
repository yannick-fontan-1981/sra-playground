// An opportunity for passing is not an obligation to keep a plate
// occupied. A body can provide a floor, a load can replace its owner,
// and an inverted link can close when occupied. Reuse the movement rules.
import {closed,held,visibleCondition} from '../../factors/processes.mjs';
import {covered,availableGround} from './pledges.mjs';
import {compilePremises} from '../premises.mjs';
import {reviewNeeds} from '../scope.mjs';

const access=compilePremises([{
  id:'world.access',family:'world',effect:'accessible',needs:['passable'],
  test:'observe the entrance or its support',review:'occupancy',version:1
}],['passable']);

export const center=(g,i)=>g.cells[i]?.source;
const point=(m,x)=>center(m.g,x);
const owner=(s,x)=>s.agents.indexOf(x);
const occupant=(s,x)=>{
  const i=owner(s,x);
  return i<0?{}:{holder:i};
};
const samePlace=(g,x,y)=>x===y||center(g,x)?.every((u,i)=>center(g,y)?.[i]===u);
export function precondition(m,actor,via){
  const {g}=m;
  if(m.state.boxes){
    const ties=g.ties.filter(t=>t.receivers.includes(via)).map(t=>t.site);
    const borrowed=g.owners[via]!==actor;
    if(!borrowed&&!ties.length)return;
    return {kind:'layer',actor,via,borrowed,ties};
  }
  const gate=g.barrier[via],water=!!g.water[via];
  if(!gate?.condition&&!water)return;
  return {kind:'surface',actor,via,gate,water};
}

export function permits(m,s,need){
  const {actor,via:x,gate,water,ties}=need;
  if(need.kind==='layer')return availableGround(m.g,s,actor,x,m.rules)&&ties.every(i=>covered(s,i));
  if((gate?.submerged||water)&&s.bridges.includes(x))return true;
  return !water&&(!gate||!closed(s,gate));
}

// The decoded map, when present, is the latest measurement. A projection
// or a still visible actor is not a fresh picture of the gate underneath.
export function evidenceFor(m,s,need,{map,latent=[]}={}){
  const {actor,via:x,gate,water,ties,borrowed}=need;
  const supports=[];
  const modeled=permits(m,s,need);
  if(need.kind==='layer'){
    const observed=(i,v)=>owner(s,i)<0&&latent.some(([,z])=>i===z)?null:v;
    for(const i of ties)supports.push({kind:'occupant',at:point(m,i),
      present:observed(i,covered(s,i)),...occupant(s,i)});
    if(borrowed){
      const person=s.agents.findIndex((u,j)=>j!==actor&&u===x);
      const load=s.boxes.findIndex(r=>r.includes(x));
      const hidden=latent.some(([,z])=>z===x);
      const present=person<0&&hidden?null:availableGround(m.g,s,actor,x,m.rules);
      supports.push({kind:'borrowed',at:point(m,x),present,
        ...(person>=0?{holder:person}:load>=0&&!hidden?{cargoOf:load}:{})});
    }
    return {modeled,open:supports.some(t=>t.present==null)?null:modeled,
      source:'support',supports};
  }
  if(water||gate?.submerged)supports.push({kind:'bridge',at:point(m,x),present:s.bridges.includes(x)});
  const c=gate?.condition;
  if(c)for(const i of c.plates){
    const present=s.covered?.includes(i)?null:held(s,{...c,plates:[i]})>0;
    supports.push({kind:gate.reversed?'inverse':'contact',at:point(m,i),present,...occupant(s,i)});
  }
  // A bridge can give access irrespective of the gate under it.
  if((water||gate?.submerged)&&s.bridges.includes(x))return {modeled,open:true,source:'bridge',supports};
  const visible=gate&&map?.cells?.[x]?visibleCondition(m.g,s,map,gate):undefined;
  const open=water?false:visible??null;
  return {modeled,open,source:water?'gap':open==null?'unmeasured':'mark',supports};
}
export function conditionKey(m,need){
  const {kind,actor,via,gate,water,ties,borrowed}=need;
  const c=gate?.condition;
  const identity=c?[c.plates,c.op,c.participants,c.pair,!!gate.reversed,gate.dir,!!gate.submerged]:
    kind==='layer'?[ties,borrowed,m.g.owners[via],m.rules.supports?.[actor]]:[water];
  return JSON.stringify([kind,actor,m.g.tones?.[actor],point(m,via),identity]);
}

// Keep the source of a contradiction. In particular an unseen mark must
// never turn into an explicit negative observation.
export function datePremise(current,from,until,at,direct=false){
  const {open,modeled,supports}=current;
  const inconsistent=open!=null&&modeled!==open;
  const contradictions=inconsistent?[{source:current.source,observed:open,modeled}]:[];
  const available=!!supports.length&&supports.every(s=>s.present!=null);
  const visible=available&&open!=null;
  if(direct){
    const state=from>at?'defer':!visible||inconsistent?'insufficient':open?'maintain':'establish';
    return {state,contradictions,branches:0};
  }
  const b=access.binding(at);
  if(visible){
    b.record('seen',{passable:open});
    b.record('law',{passable:modeled});
  }
  const {items,spent}=reviewNeeds(b,[{goal:'accessible',from,until}],at,1);
  return {state:items[0].state,contradictions,branches:spent};
}
export function movement(m,need,beyond,s,origin=m.state.agents[need.actor]){
  const p=s?.agents?.[need.actor];
  if(!point(m,p))return 'unknown';
  if(samePlace(m.g,p,need.via))return 'via';
  if(samePlace(m.g,p,beyond))return 'beyond';
  const metric=x=>point(m,x).reduce((n,r,i)=>n+Math.abs(r-point(m,need.via)[i]),0);
  return metric(p)<metric(origin)?'approach':'elsewhere';
}
