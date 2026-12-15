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

globalThis.emitRetreat = (p, order, index, o, command) => {
  if (!p.at || !p.plan?.input || !p.local?.hypotheses) return;
  const choice = p.steps[index].resolutionExplanation.choice;
  const trial = p.comparisons?.[index];
  if (trial) assert.deepEqual(choice.facts.retreat, trial);
  dump('issued', {
    order,
    index,
    level: o.levels_completed + 1,
    source: p.binding.observation_ref,
    at: o.observation_ref,
    command,
    plan: p.actions.length,
    kind: choice.facts.kind,
    goal: choice.facts.routeGoal,
    remaining: choice.facts.routeLength,
    forecast: choice.facts.projected,
    retreat: trial,
    orders: choice.facts.alternatives,
    ...(trial && trial.comparison.default !== trial.forecast.input ? { clause: choice.clause } : {}),
  });
};
globalThis.observedReaction = (before, after, command, comparison, actual, verdict, first, second) => {
  if (!comparison) return;
  dump('observed', {
    at: before.observation_ref,
    after: after.observation_ref,
    command: command.action_ref,
    actual,
    verdict,
    first,
    second,
  });
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (url.endsWith('/sic/reactive-target.ts')) {
      const key = 'const trial = actual && !local.edges[k]';
      const line =
        'globalThis.observedReaction(before,after,_action,comparison,actual,verdict,comparison ? readPursuitState(first,local.layout,proposal.testedObstacle) : null,comparison ? readPursuitState(second,local.layout,proposal.testedObstacle) : null);';
      assert.equal(String(mod.source).split(key).length, 2);
      return { ...mod, source: String(mod.source).replace(key, line + key) };
    }
    if (!url.endsWith('/scripts/check-sic-chronological.mjs') && !url.endsWith('/sic/relation-engine.ts'))
      return mod;
    const s = String(mod.source);
    const [key, line] = url.endsWith('/sic/relation-engine.ts')
      ? [
          'this.phases.release(o,p,family,index,order);',
          'this.phases.release(o,p,family,index,order);globalThis.emitRetreat(p,order,index,o,command);',
        ]
      : [
          'return await service.handle(operation);',
          'return globalThis.ticketLog(operation,await service.handle(operation),recoveries.reset);',
        ];
    assert.equal(s.split(key).length, 2);
    return { ...mod, source: s.replace(key, line) };
  },
});
