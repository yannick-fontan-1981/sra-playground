// Lecture passive des tickets déjà exécutés, du plan présenté à l’arbitrage
// et de ses clôtures. Aucun second parcours pour le contrat de continuité.
import { appendFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { bindContinuityPlan, collectContinuityReturn } from '../../../../scripts/sic-continuity-evidence.mjs';
let pending, plan;
const dump = (suffix, data) =>
  appendFileSync(process.env.RS_WINDOW + '.' + suffix, JSON.stringify(data) + '\n');
globalThis.ticketLog = (op, answer, resets) => {
  if (op.type === 'advance') {
    assert.equal(pending.id, op.ticketId);
    const { level, decisionRevision, actionIndex, actionRef, data } = pending;
    const result = collectContinuityReturn(pending, plan, answer.snapshot.trace);
    const guards = answer.snapshot.trace.filter(
      (p) => p.kind === 'before_guard' && p.index === actionIndex + 1,
    );
    const guard = guards.at(-1);
    dump('tickets', {
      level,
      decisionRevision,
      actionIndex,
      action: actionRef,
      ...(actionRef === 'ACTION6' ? { data } : {}),
      resets,
      ...result,
      ...(guard && guard.observation_ref === result.outcome?.observation_ref
        ? { nextGuard: { index: guard.index, admitted: guard.admitted, point: guard.point_bound } }
        : {}),
    });
  }
  pending = answer.ticket;
  plan = bindContinuityPlan(pending, answer.snapshot.trace, plan);
  return answer;
};
globalThis.emitWindow = (p, order, index, o, command) => {
  const leg = p.plan?.window?.[index];
  if (!leg) return;
  const choice = p.steps[index].resolutionExplanation.choice;
  const facts = choice.facts;
  dump('windows', {
    order,
    level: o.levels_completed + 1,
    index,
    at: o.observation_ref,
    source: p.binding.observation_ref,
    command,
    leg,
    plan: p.plan.window.length,
    clock: p.local.cycleEvidence,
    cited: p.route_refs.includes(p.local.cycleEvidence),
    fact: facts.timingPlan,
    period: facts.timing.period,
    origin: facts.origin,
    target: facts.target,
  });
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/scripts/check-sic-chronological.mjs') && !url.endsWith('/sic/relation-engine.ts'))
      return mod;
    const s = String(mod.source);
    const [key, line] = url.endsWith('/sic/relation-engine.ts')
      ? [
          'this.phases.release(o,p,family,index,order);',
          'this.phases.release(o,p,family,index,order);globalThis.emitWindow(p,order,index,o,command);',
        ]
      : [
          'return await service.handle(operation);',
          'return globalThis.ticketLog(operation,await service.handle(operation),recoveries.reset);',
        ];
    assert.equal(s.split(key).length, 2);
    return { ...mod, source: s.replace(key, line) };
  },
});
