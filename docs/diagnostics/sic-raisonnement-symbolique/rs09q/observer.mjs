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

const queues = new Map();
globalThis.recordRanking = (source, candidates, ranked) => {
  const old = candidates
    .filter((q) => q.steps.length)
    .sort((a, b) => a.cost - b.cost || b.survivors - a.survivors);
  if (!ranked) return;
  assert.deepEqual(
    old,
    ranked.supported.map((q) => q.route),
  );
  const first = old[0],
    sameCost = candidates.filter((q) => q.cost === first.cost);
  const name = (q) => JSON.stringify(q.steps[0].action);
  const types = (a) => new Set(a.map(name)).size;
  const best = ranked.ties.map((q) => q.route);
  assert.deepEqual(
    best,
    old.filter((q) => q.cost === first.cost && q.survivors === first.survivors),
  );
  queues.set(source, {
    candidates: old.length,
    types: types(old),
    sameCost: sameCost.length,
    options: types(sameCost),
    ties: best.length,
    selected: types(best),
    replaced: name(sameCost[0]) !== name(first),
    best: first.steps,
    final: first.survivors,
    alternatives: old.map((t) => [name(t), t.cost, t.survivors]),
  });
};
globalThis.emitFlow = (p, order, index, o, command) => {
  const at = o.observation_ref,
    source = p.binding?.observation_ref,
    level = o.levels_completed + 1;
  if (p.kind === 'sic_verify_matching_slot_transfers') {
    const step = p.schedule[index],
      choice = p.steps[index].resolutionExplanation.choice;
    const { stage, slot, source: token } = step.move.choiceFacts;
    dump('slots', {
      source,
      at,
      level,
      order,
      index,
      command,
      stage,
      slot,
      token,
      receipt: p.local.receipts?.[(step.move.call ? 'call:' : '') + stage],
      evidence: p.route_refs,
      requested: p.actions.length,
      before: step.before,
      expected: step.move.expected,
      forecast: step.balance,
      reserved: choice.facts.reserved,
      ...(index
        ? {}
        : {
            stock: p.stock,
            layout: p.local.layout,
            receipts: p.local.receipts,
            resources: p.resources.map((t) => t.id),
          }),
    });
  } else if (queues.has(source) && p.reserve && p.prediction !== undefined) {
    dump('queue', {
      source,
      at,
      level,
      order,
      index,
      command,
      forecast: p.balance,
      reserve: p.reserve,
      projection: p.prediction,
      ranking: queues.get(source),
    });
  }
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (url.endsWith('/sic/ordered-replenishment.ts')) {
      const key = 'if (!ranked) return null;';
      const line = 'globalThis.recordRanking(observation.observation_ref,candidates,ranked);';
      assert.equal(String(mod.source).split(key).length, 2);
      return { ...mod, source: String(mod.source).replace(key, line + key) };
    }
    if (!url.endsWith('/scripts/check-sic-chronological.mjs') && !url.endsWith('/sic/relation-engine.ts'))
      return mod;
    const s = String(mod.source);
    const [key, line] = url.endsWith('/sic/relation-engine.ts')
      ? [
          'this.phases.release(o,p,family,index,order);',
          'this.phases.release(o,p,family,index,order);globalThis.emitFlow(p,order,index,o,command);',
        ]
      : [
          'return await service.handle(operation);',
          'return globalThis.ticketLog(operation,await service.handle(operation),recoveries.reset);',
        ];
    assert.equal(s.split(key).length, 2);
    return { ...mod, source: s.replace(key, line) };
  },
});
