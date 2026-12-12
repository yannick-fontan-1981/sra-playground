// Pure pre-command proposal. Pass the retained suffix and h.shape.inks in the
// planner's order. A screenshot or the index of an actor in a later scene
// cannot recover this relation.
import type {RelayStep} from '../../../../../src/sic/observed-relay-plan.ts';
import type {ActorChoiceFacts} from '../../../../../src/sic/choice-actor-rationales.ts';
import {action, count, input, noun, sentences, site} from '../../../../../src/sic/reasoning-english.ts';

const cell=(p:number)=>Number.isSafeInteger(p) && p>=0 && p<64*64;
const at=(p:number)=>site(1+p%64,1+Math.floor(p/64));
const encode=([x,y]:readonly number[])=>x!==undefined && y!==undefined
  && Number.isSafeInteger(x)&&x>=0&&x<64&&Number.isSafeInteger(y)&&y>=0&&y<64 ? x+64*y : NaN;
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const changesLoad=(s:RelayStep)=>s.before.loads.some(c=>!s.after.loads.includes(c))
  || s.after.supports.some(c=>!s.before.supports.includes(c));

/** A positioning move for one actor, then a predicted transfer by another.
 * Explain a retained destination only if its owner stays there through the
 * transfer and the intended next actor is identifiable in the captured plan. */
export function relayHandoffReason(f:ActorChoiceFacts,line:readonly RelayStep[],inks:readonly number[],evidence:readonly string[]){
  const future=f.relay?.future, first=line[0];
  if(f.select!==undefined || !first || !f.to || !f.relay || !future || future.kind!=='transfer' || !future.target
    || f.relay?.remaining!==line.length || inks.length!==f.actors.length || new Set(inks).size!==inks.length
    || !inks.every(i=>Number.isSafeInteger(i)&&i>=0&&f.actors.filter(a=>a.ink===i).length===1)
    || !future.evidence || !evidence.includes(future.evidence) || future.remaining<=0) return;
  if(!Number.isSafeInteger(f.index)||f.index<0||!future.evidence.trim()
    || new Set(f.relay.goals.map(encode)).size!==f.relay.goals.length
    || !f.relay.goals.every(p=>cell(encode(p))) || f.relay.finalActors.length!==inks.length
    || !same(f.relay.finalActors.map(encode),line.at(-1)!.after.actors)
    || f.index===0 && !f.actors.every(a=>encode(a.cell)===first.before.actors[inks.indexOf(a.ink)]))return;
  const index=line.findIndex(s=>s.projected.length>0 || changesLoad(s));
  if(index!==future.remaining) return;
  const transfer=line[index]!, active=first.actor, owner=transfer.actor;
  const path=line.slice(0,index+1);
  if(inks[active]!==f.actor || active===owner || transfer.action!==future.command || first.action!==f.command
    || !/^ACTION[1-5]$/.test(first.action) || !/^ACTION[1-5]$/.test(transfer.action)
    || !same(transfer.projected,[transfer.after.actors[owner]]) || changesLoad(transfer)
    || transfer.before.actors[owner]!==encode(future.at) || transfer.after.actors[owner]!==encode(future.target)
    || first.before.actors[active]!==encode(f.from) || first.after.actors[active]!==encode(f.to)) return;
  const handoff=path.findIndex(s=>s.actor!==active);
  if(handoff<1 || !path.slice(handoff).every(s=>s.actor===owner))return;
  for(const [i,s] of path.entries()){
    if(!Number.isSafeInteger(s.actor)||s.actor<0||s.actor>=inks.length || i>0&&!same(path[i-1]!.after,s.before))return;
    for(const state of [s.before,s.after])if(state.actors.length!==inks.length||!state.actors.every(cell)
      || new Set(state.actors).size!==inks.length)return;
    if(s.before.actors.some((p,j)=>j!==s.actor && s.after.actors[j]!==p))return;
    if(s.before.actors[s.actor]===s.after.actors[s.actor])return;
  }
  const goal=path[handoff]!.before.actors[active]!;
  if(!f.relay.goals.some(p=>encode(p)===goal)||f.relay.goals.length<2||!f.relay.goals.every(p=>f.relay!.finalActors.some(q=>same(q,p))))return;
  if(!f.relay.finalActors[active] || encode(f.relay.finalActors[active]!)!==goal
    || path.slice(0,handoff).some(s=>s.before.actors[active]===goal))return;
  const actor=noun('piece',{ink:f.actor}), other=noun('piece',{ink:inks[owner]!});
  const destination=noun('destination',{modifier:'marked',location:at(goal)});
  const need=action('require',{subject:noun('plan'),object:noun('occupancy',{
    modifier:'simultaneous',of:count('destination',f.relay.goals.length,undefined,'matching')})});
  const step=action('move',{subject:input(Number(f.command.slice(6))),object:actor,tense:'would',
    origin:at(encode(f.from)),destination:{preposition:'to',term:handoff===1?destination:at(encode(f.to))}});
  const remaining=handoff>1?[action('need',{subject:actor,object:count('move',handoff-1,undefined,'additional'),
    purpose:action('reach',{object:destination})})]:[];
  const pending=action('require',{subject:noun('transfer',{modifier:'projected'}),
    object:noun('alignment',{of:other,location:at(encode(future.at))})});
  const landing=action('move',{subject:input(Number(transfer.action.slice(6))),object:other,tense:'would',
    origin:at(encode(future.at)),destination:{preposition:'to',term:at(encode(future.target))}});
  const hold=action('stay',{subject:actor,tense:'would',destination:{preposition:'on',term:destination}});
  return {active:f.actor,owner:inks[owner]!,handoff,transfer:index,
    clause:sentences(need,step,...remaining,pending,landing,hold)};
}
