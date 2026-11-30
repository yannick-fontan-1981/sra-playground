
import { registerHooks } from 'node:module';
const leaf='/src/sic/observed-actor-composition.ts', entry='/scripts/check-sic-chronological.mjs';
registerHooks({load(url,context,next){
  const loaded=next(url,context),p=new URL(url).pathname;
  if (!p.endsWith(leaf)&&!p.endsWith(entry))return loaded;
  let source=String(loaded.source);
  const change=(old,next)=>{if(source.split(old).length!==2)throw new Error('Probe anchor missing '+old);source=source.replace(old,()=>next)};
  if(p.endsWith(leaf)){
    change('      if (!shape) return null;', "      if (!shape) { Reflect.get(globalThis,'sicAuditObserve')?.(o, 'roster_unbound'); return null; }");
    change('      if (!scene) return null;', "      if (!scene) { Reflect.get(globalThis,'sicAuditObserve')?.(o, 'scene_unbound', {shape:shape.inks.length}); return null; }");
    change('      if(!offer || remaining<1) return null;', `      Reflect.get(globalThis,'sicAuditObserve')?.(o, 'decoded', {
      actors:scene.actors.length, goals:scene.goals.length, plates:scene.plates.length, active:scene.active.ink,
      directions:scene.actors.map(actor=>observedDirections(h,actor.ink).length),
      oneActorGoalRoute:!!(directed?.kind==='bring_actor_to_unoccupied_destination'),
      planned:planned?.kind??null, offer:offer?.kind??null, planLength:offer?.steps.length,
      holder:!!h.loadHeldGate, relay:!!h.relayField, reflected:!!h.transfer?.triggerEvidence,
      trigger:!!h.trigger, roles:Object.keys(h.roles??{}).length });
      if(!offer || remaining<1) return null;`);
  }else{
    change('  const recoveries = { reset: 0, undo: 0 };', `  const recoveries = { reset: 0, undo: 0 };
  const checkpoints = new Map();
  Reflect.set(globalThis, 'sicAuditObserve', (observation, reason, values) => {
    const ref=observation.observation_ref;
    checkpoints.set(ref,{ref,kind:reason,...values});
  });`);
    change("trace:trajectory.digest('hex')};", "      checkpoints:[...checkpoints.values()], trace:trajectory.digest('hex')};");
  }
  return {...loaded,source};
}});
