import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { controller } from './controller.mjs';
await import('../rs05m/native.mjs');
export function install(interpret, investigate) {
  const policy = process.env.RS_REUSE ?? 'direct';
  assert.ok(['direct', 'local', 'complete'].includes(policy));
  const c = controller(policy, interpret, investigate);
  if (process.env.RS_PROGRESS) {
    const progress = globalThis.captureProgress;
    globalThis.captureProgress = (...args) => {
      progress(...args);
      const decisions = globalThis.experimentAudit().decisions;
      const last = decisions.at(-1);
      const episode = c.log.episodes.at(-1);
      if (last.credit || decisions.length % 25 === 1 || episode?.executed.length === 1)
        appendFileSync(
          process.env.RS_PROGRESS,
          JSON.stringify({
            at: decisions.length,
            level: last.level,
            strategy: last.strategy,
            credit: last.credit,
            cost: episode?.cost,
            executed: episode?.executed.length,
            stop: episode?.stop,
          }) + '\n',
        );
    };
  }
  globalThis.reuse = c;
  const origin = globalThis.tryFirstRoles;
  globalThis.tryFirstRoles = (scene, shape, o, rows) => {
    origin(scene, shape, o, rows);
    if (globalThis.experimentAudit().cues.some((x) => x.source === o.observation_ref))
      c.seedRoles(scene, shape, o);
  };
  const audit = globalThis.experimentAudit;
  globalThis.experimentAudit = () => ({ ...audit(), reuse: c.log });
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      if (!url.endsWith('/sic/observed-actor-composition.ts')) return r;
      function append(token, body) {
        const s = String(r.source);
        assert.equal(s.split(token).length, 2, token);
        r.source = s.replace(token, token + '\n' + body + '\n');
      }
      append(
        'if (h.epoch!==o.level_epoch) h={...fresh(o.level_epoch),...(h.transfer?{transfer:h.transfer}:{})};',
        `
 const reuse=globalThis.reuse.propose(o,rows,remaining,gateMark,occupiedControl,diagonalAperture);
 if(reuse){
  const {scene,steps,refs,shape}=reuse,kind='compose_group_destination_after_access';
  h.shape=shape;
  for(const step of steps)if(step.select!==undefined){
    step.action=address(step.from,shape);
    step.point_binding=await ObservedInputDomain.makeLocusWitness(o,rows,[step.action.data.x,step.action.data.y],{reason:kind,evidence:refs});
  }
  return proposed(o,{kind,steps,ink:scene.active.ink,score:220,evidence:refs},steps,refs,h,scene);
 }`,
      );
      append(
        'const step=p.steps[index]!, scene=h.shape&&decode(packet.frame_rows,h.shape,h);',
        `
 if(step.common){
  const admitted=!h.rejectedLossChoices?.includes(materialChoice(o,step.action))&&globalThis.reuse.allowed(step,packet.frame_rows);
  return {admitted,reason:admitted?'measured_actor_and_cargo_pose':'changed_actor_or_cargo_pose'};
 }`,
      );
      append(
        'after(p,index,b,a,first,second,frames=[]) {',
        'if(p.steps[index].common)return globalThis.reuse.after(p.steps[index],second,b,a);',
      );
      append(
        'record(b,a,action,first,second,p,index,frames=[]) {',
        'globalThis.reuse.record(b,a,action,first,second,p.steps[index]); if(p.steps[index].common)return;',
      );
      return r;
    },
  });
}
