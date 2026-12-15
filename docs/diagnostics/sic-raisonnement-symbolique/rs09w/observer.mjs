import { appendFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { bindContinuityPlan, collectContinuityReturn } from '../../../../scripts/sic-continuity-evidence.mjs';
const dump = (k, t) => appendFileSync(process.env.RS_WINDOW + '.' + k, JSON.stringify(t) + '\n');
globalThis.observePlan = (p, result) => dump('plans', { p, result });
let pending, plan, prediction;
globalThis.readAct = (op, answer, resets, code) => {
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
    dump(code + '.tickets', {
      level,
      decisionRevision,
      actionIndex,
      action: actionRef,
      ...(actionRef === 'ACTION6' ? { data } : {}),
      resets,
      ...result,

      ...(guard
        ? { nextGuard: { index: guard.index, admitted: guard.admitted, point: guard.point_bound } }
        : {}),
    });
    dump(code + '.returns', {
      at: observationRef,
      after: result.outcome?.observation_ref,
      level,
      index: actionIndex,
      prediction,
      reading: actual?.resolutionObservation,
      reason: result.outcome?.reason,
    });
  }
  pending = answer.ticket;
  plan = bindContinuityPlan(pending, answer.snapshot.trace, plan);
  const proposal = answer.snapshot.proposal;
  prediction = proposal?.correction ?? null;
  return answer;
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (url.endsWith('/sic/inner-voice-correction.ts')) {
      const tag = 'export function forecastCorrection(';
      assert.equal(String(mod.source).split(tag).length, 2);
      return {
        ...mod,
        source:
          String(mod.source).replace(tag, 'function original(') +
          '\nexport function forecastCorrection(p){const result=original(p);globalThis.observePlan(p,result);return result;}\n',
      };
    }
    if (!url.endsWith('/scripts/check-sic-chronological.mjs')) return mod;
    const source = String(mod.source),
      tag = 'return await service.handle(operation);';
    assert.equal(source.split(tag).length, 2);
    return {
      ...mod,
      source: source.replace(
        tag,
        'return globalThis.readAct(operation,await service.handle(operation),recoveries.reset,code);',
      ),
    };
  },
});
