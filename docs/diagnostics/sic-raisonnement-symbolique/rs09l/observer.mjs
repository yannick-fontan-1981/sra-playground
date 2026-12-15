// Diagnostic uniquement. Lire la proposition effectivement émise, sans changer la commande.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
if (!process.env.RS_TIMING) throw Error('RS_TIMING');
globalThis.recordTiming = (o, p, family, index, order, command) => {
  const intent = p.phasePlan?.steps[index];
  if (!intent?.rules.includes('C12')) return;
  const field = p.field ?? p.patrol,
    contact = p.step?.mobileContact ?? p.rendezvous?.timing;
  const cycle = field?.mobile?.cycle ?? field?.cycle;
  appendFileSync(
    process.env.RS_TIMING,
    JSON.stringify({
      family,
      level: o.levels_completed + 1,
      at: o.observation_ref,
      index,
      order,
      command,
      origin: p.phasePlan.origin,
      question: intent.question,
      phase: intent.phase,
      ...(contact
        ? {
            contact,
            from: field.at,
            to: p.step?.target.point ?? p.rendezvous.target,
            counter: field.counter,
            position: cycle.phase,
            positions: cycle.positions,
          }
        : { strategy: p.strategy, edit: p.edit }),
    }) + '\n',
  );
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/relation-engine.ts')) return mod;
    const source = String(mod.source),
      line = 'this.phases.release(o,p,family,index,order);';
    assert.equal(source.split(line).length, 2);
    return {
      ...mod,
      source: source.replace(line, line + 'globalThis.recordTiming(o,p,family,index,order,command);'),
    };
  },
});
