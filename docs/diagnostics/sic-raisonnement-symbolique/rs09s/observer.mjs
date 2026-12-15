import { appendFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import {
  bindContinuityPlan,
  collectContinuityReturn,
  captureQueuedControl,
  completeQueuedControl,
} from '../../../../scripts/sic-continuity-evidence.mjs';
const dump = (k, t) => appendFileSync(process.env.RS_WINDOW + '.' + k, JSON.stringify(t) + '\n');
let pending, plan, queued, prediction;
globalThis.readAct = (op, answer, resets, solver) => {
  if (op.type === 'advance') {
    assert.equal(op.ticketId, pending.id);
    const { level, decisionRevision, actionIndex, actionRef, data, observationRef } = pending;
    const { trace, levelsCompleted } = answer.snapshot;
    const result = collectContinuityReturn(pending, plan, trace);
    const actual = trace.findLast(
      (e) => e.kind === 'actual_outcome' && e.index === actionIndex && e.sic_plan === plan.id,
    );
    const guard = trace.findLast(
      (e) =>
        e.kind === 'before_guard' &&
        e.index === actionIndex + 1 &&
        e.observation_ref === result.outcome?.observation_ref,
    );
    const q = queued
      ? completeQueuedControl(
          queued,
          () => solver.families.find((t) => t.id === plan.family)?.state()?.state,
          result,
          levelsCompleted,
        )
      : null;
    dump('tickets', {
      level,
      decisionRevision,
      actionIndex,
      action: actionRef,
      ...(actionRef === 'ACTION6' ? { data } : {}),
      resets,
      ...result,
      ...(q ? { queued: q } : {}),
      ...(guard
        ? { nextGuard: { index: guard.index, admitted: guard.admitted, point: guard.point_bound } }
        : {}),
    });
    dump('returns', {
      at: observationRef,
      after: result.outcome?.observation_ref,
      level,
      index: actionIndex,
      prediction,
      transaction: actual?.resolutionObservation?.transaction,
      reason: result.outcome?.reason,
    });
  }
  pending = answer.ticket;
  plan = bindContinuityPlan(pending, answer.snapshot.trace, plan);
  const proposal = answer.snapshot.proposal;
  queued = captureQueuedControl(proposal, pending);
  const stage = proposal?.operations?.[pending?.actionIndex];
  prediction = stage?.contract ?? stage ?? proposal?.assignment?.contract ?? null;
  if (pending && !pending.actionIndex && proposal?.local?.results)
    dump('reuse', {
      source: pending.observationRef,
      level: pending.level,
      results: proposal.local.results,
      receipts: proposal.local.receipts,
      actions: proposal.actions,
      proof: proposal.route_refs,
    });
  return answer;
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/scripts/check-sic-chronological.mjs')) return mod;
    const source = String(mod.source),
      tag = 'return await service.handle(operation);';
    assert.equal(source.split(tag).length, 2);
    return {
      ...mod,
      source: source.replace(
        tag,
        'return globalThis.readAct(operation,await service.handle(operation),recoveries.reset,solver);',
      ),
    };
  },
});
