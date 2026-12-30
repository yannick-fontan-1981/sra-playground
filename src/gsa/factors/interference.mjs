// Share a timed physical effect, never another planner's chosen action,
// intention, proposed route or terminal condition. An occupied tile can
// be harmless now but change a property when the actor reaches it.
import {key,at,vector} from './scene.mjs';
import {effectId} from './substitution.mjs';
import {form} from './orbits.mjs';
import {readings} from './variables.mjs';
import {displaySlot} from './condition-witness.mjs';

export const interferenceFields='considered matched timed imminent ambiguous alternatives isolated known predicted contradicted proposed issued interrupted moved maintained revised unavailable rewarded';
export const interferenceCounts=()=>Object.fromEntries(interferenceFields.split(' ').map(k=>[k,0]));
const measure=(scene,slot)=>scene?readings(scene).filter(t=>displaySlot(t)===slot):[];
const incomingAt=t=>t.locations[1%t.locations.length];
const match=(scene,active)=>measure(scene,active.slot).find(t=>form(t)===active.value);

// The intervention is hypothetical. A conflicting projection cannot
// certify a change and an unobserved location is never a discovered law.
export function contactEffect(laws,mark,display){
  const id=effectId('contact/remote',mark.structure);
  const rule=laws?.memory.get(id);
  if(!rule?.samples||rule.samples<=rule.rejected)return;
  const forms=laws.predict(rule,display).map(form);
  const before=form(display);
  return {samples:rule.samples,last:rule.last,alternatives:forms.length,
    changes:!!forms.length&&!forms.includes(before),stable:forms.includes(before)};
}

export function predictInterference(groups,laws,scene,counts){
  if(!counts)return;
  return (graph,task,alternative)=>{
    counts.considered++;
    const {view,protect,proof}=task;
    if(!protect||!proof.agreement||!proof.learned)return;
    const compatible=(groups??[]).filter(g=>key(g.center)===graph.first&&g.rate===view.m.stride&&
      view.m.hit(g.center)===view.actor&&g.sign.every(k=>k===1));
    if(compatible.length!==1)return;
    counts.matched++;
    const [group]=compatible,items=group.timed;
    if(!items?.length)return;
    counts.timed++;
    const first=graph.forward.get(graph.first);
    const next=first?.get(alternative)?.to,other=first?.get(task.command.d)?.to;
    const proposed=at(group.center,vector(view.actor.p,proof.projected),group.rate);
    if(next==null||next===other||other!==key(proposed))return;
    const incoming=items.filter(t=>key(incomingAt(t))===next);
    if(!incoming.length)return;
    counts.imminent++;
    if(incoming.length!==1){counts.ambiguous++;return}
    if(items.some(t=>key(incomingAt(t))===other)){counts.alternatives++;return}
    const [item]=incoming,display=match(scene,protect);
    if(!display)return;
    counts.isolated++;
    const effect=contactEffect(laws,item.mark,display);
    if(!effect)return;
    counts.known++;
    if(!effect.changes){
      counts[effect.stable?'contradicted':'unavailable']++;return;
    }
    counts.predicted++;
    return {from:item.p,to:incomingAt(item),delay:1,witness:item.ref,
      support:item.support,samples:effect.samples,alternatives:effect.alternatives,last:effect.last};
  };
}
export function inspectProtection(counts,test,n,d,credit,moved){
  if(!test?.proof.order?.interference)return;
  if(test.command.d!==d){counts.interrupted++;return}
  counts.issued++;
  if(credit){counts.rewarded++;return}
  if(moved)counts.moved++;
  const current=measure(n,test.protect.slot);
  const known=new Set(current.map(form));
  if(known.size!==1){counts.unavailable++;return}
  counts[known.has(test.protect.value)?'maintained':'revised']++;
}
