import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { bindContinuityPlan, collectContinuityReturn } from '../../../../scripts/sic-continuity-evidence.mjs';

const dump = (k, t) =>
  appendFileSync(process.env.RS_WINDOW + '.' + codeNow + '.' + k, JSON.stringify(t) + '\n');
let codeNow, pending, plan, source;
globalThis.captureBoard = (code, order, board, proposal) => {
  codeNow = code;
  source = pending.observationRef;
  const index = pending.actionIndex;
  const leg = proposal?.legs?.[index];
  const hash = createHash('sha256').update(JSON.stringify(board.frame)).digest('hex');
  const decision = leg
    ? {
        chosen: leg.ranking.chosen.index,
        projections: leg.ranking.options.map((o) => o.projection ?? null),
        comparisons: leg.ranking.comparisons,
        reversible: proposal.reversible,
        scene: leg.scene,
        belief: proposal.belief,
        remaining: proposal.budget - index,
      }
    : proposal?.domain
      ? {
          domain: proposal.domain,
          chosen: proposal.choice,
          projection: proposal.projection,
          comparisons: proposal.comparisons,
        }
      : null;
  dump('boards', {
    order,
    level: board.level,
    source,
    index,
    hash,
    decision,
    available: proposal?.contrasts?.[index]?.available,
    proof: proposal?.route_refs,
    owner: proposal?.kind,
    strategy: proposal?.sicLocalDecision?.strategy,
    frame: board.frame,
  });
};
globalThis.captureAfter = (board) =>
  dump('physical', {
    source,
    frame: board.frame,
    frames: board.frames,
    done: board.levelsCompleted,
    state: board.state,
  });
globalThis.readAct = (op, answer, resets) => {
  if (op.type === 'advance') {
    assert.equal(op.ticketId, pending.id);
    const { level, decisionRevision, actionIndex, actionRef, data, observationRef } = pending;
    const result = collectContinuityReturn(pending, plan, answer.snapshot.trace);
    dump('tickets', {
      level,
      decisionRevision,
      actionIndex,
      action: actionRef,
      data,
      resets,
      at: observationRef,
      ...result,
    });
  }
  pending = answer.ticket;
  plan = bindContinuityPlan(pending, answer.snapshot.trace, plan);
  return answer;
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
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
          'return globalThis.readAct(operation,await service.handle(operation),recoveries.reset,code);',
        ),
    };
  },
});
