import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { bindContinuityPlan, collectContinuityReturn } from '../../../../scripts/sic-continuity-evidence.mjs';
import {
  capturePopulationControl,
  measurePopulationReturn,
  completePopulationControl,
} from '../../../../scripts/sic-population-continuity.mjs';
import { measureReferencePopulation } from '../../../../src/logos-engine/v6-reference-population-observation.ts';
let capture, owner, codeNow;
globalThis.captureAfter = (board) => {
  if (capture)
    capture = measurePopulationReturn(
      capture,
      board.frame,
      owner,
      measureReferencePopulation,
      board.levelsCompleted,
    );
};
const dump = (k, t) => appendFileSync(process.env.RS_WINDOW + '.' + k, JSON.stringify(t) + '\n');
globalThis.captureOperation = (name, args, result) =>
  dump(codeNow + '.' + name, { args: args.map((a) => (a instanceof Map ? [...a] : a)), result });
globalThis.captureBoard = (code, order, board, proposal) => {
  codeNow = code;
  owner = proposal;
  capture = capturePopulationControl(proposal, pending, board.frame, measureReferencePopulation);
  const hash = createHash('sha256').update(JSON.stringify(board.frame)).digest('hex');
  dump(code + '.boards', {
    order,
    level: board.level,
    hash,
    intermediate: proposal?.intermediate,
    preservation: proposal?.preservation,
    repairs: proposal?.repairs,
    proof: proposal?.route_refs,
  });
};
let pending, plan, prediction;
globalThis.readAct = (op, answer, resets, code, solver) => {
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
      ...(capture
        ? {
            population: completePopulationControl(
              capture,
              () => solver.families.find((t) => t.id === plan.family)?.state(),
              result,
            ),
          }
        : {}),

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
    const reasoning = url.endsWith('/sic/inner-voice-progress.ts');
    if (reasoning || url.endsWith('/sic/inner-voice-obligations.ts')) {
      let source = String(mod.source);
      for (const name of reasoning ? ['assessProgress'] : ['observeRepairs', 'resumeRepairs']) {
        const tag = 'export function ' + name + '(';
        assert.equal(source.split(tag).length, 2);
        source =
          source.replace(tag, 'function original_' + name + '(') +
          '\nexport function ' +
          name +
          '(...args){const result=original_' +
          name +
          '(...args);globalThis.captureOperation("' +
          name +
          '",args,result);return result;}\n';
      }
      return { ...mod, source };
    }
    if (!url.endsWith('/scripts/check-sic-chronological.mjs')) return mod;
    const source = String(mod.source),
      tag = 'return await service.handle(operation);';
    assert.equal(source.split(tag).length, 2);
    const back = 'const executionMs=performance.now()-issued;';
    assert.equal(source.split(back).length, 2);
    const dispatch = 'const previous=board; board=await game(';
    assert.equal(source.split(dispatch).length, 2);
    return {
      ...mod,
      source: source
        .replace(back, 'globalThis.captureAfter(board);' + back)
        .replace(
          dispatch,
          'globalThis.captureBoard(code,effects.length+1,board,agent.snapshot.proposal);' + dispatch,
        )
        .replace(
          tag,
          'return globalThis.readAct(operation,await service.handle(operation),recoveries.reset,code,solver);',
        ),
    };
  },
});
