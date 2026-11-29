import { performance } from 'node:perf_hooks';
import { createHash } from 'node:crypto';
import { CausalTemporalAccess } from '../../src/sic/causal-temporal-access.ts';
import { agentInput, initialState, publicFrame, step } from './environment.mjs';
import { oracleReplay, oracleAuditAblation, oracleDistinguish } from './oracle.mjs';

const clone = value => structuredClone(value);
export const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
function hide(frame, removed) {
  if (!removed.has(frame.ref)) return clone(frame);
  return { ...clone(frame), channels: Object.fromEntries(Object.keys(frame.channels).map(id => [id, null])) };
}

/** Only public command cards and actually returned frames cross the subject boundary. */
export function runEpisode(spec, worldIndex = 0, variant = 'universal', { prefix = [], removedEvidence = [], checkpointExplored = 0 } = {}) {
  const started = performance.now(), input = agentInput(spec, worldIndex), removed = new Set(removedEvidence);
  const { budget, initialFrame, ...task } = input;
  const subject = new CausalTemporalAccess(task, budget, hide(initialFrame, removed), variant);
  let state = initialState(spec, worldIndex), current = initialFrame, stopped = null;
  const trace = [];
  for (const row of prefix) {
    const result = step(spec, state, row.decision.action);
    if (!result.receipt.accepted || digest(result.frames) !== digest(row.frames)) throw new Error('Ablation prefix changed its physical execution');
    subject.consume(row.decision.action, result.frames.map(frame => hide(frame, removed)));
    state = result.state; current = result.frames.at(-1); trace.push(clone(row));
  }
  subject.explored = checkpointExplored;
  while (state.status === 'RUNNING' && state.actions < budget.actions && state.time < budget.ticks) {
    const decision = subject.decide();
    if (!decision?.action) { stopped = decision ?? { stop: 'no_decision' }; break; }
    const result = step(spec, state, decision.action);
    if (!result.receipt.accepted) { stopped = { stop: 'rejected_command', receipt: result.receipt }; break; }
    trace.push({ before: clone(current), decision: clone(decision), receipt: result.receipt,
      frames: result.frames, after: clone(result.frames.at(-1)) });
    subject.consume(decision.action, result.frames.map(frame => hide(frame, removed)));
    state = result.state; current = result.frames.at(-1);
  }
  const audit = oracleReplay(spec, worldIndex, trace);
  const success = state.status === 'CROSSED' && audit.executionValid && audit.evidenceValid;
  return { variant, world: worldIndex, success, predictionsVerified: audit.predictionErrors.length === 0, crossed: state.status === 'CROSSED', terminal: state.status,
    officialSimulatedWins: state.score, nativeVictories: 0, commands: state.actions, gameTicks: state.time,
    wallMs: performance.now() - started, expanded: subject.explored, stopped,
    remaining: subject.remaining(), causalKinds: subject.belief.kinds(), alternatives: subject.belief.alternatives.length,
    initialFrame, trace, audit, traceHash: digest(trace.map(row => ({ action: row.decision.action, frames: row.frames }))) };
}

export function firstDifference(before, after) {
  const n = Math.max(before.trace.length, after.trace.length);
  for (let index = 0; index < n; index++) {
    const a = before.trace[index], b = after.trace[index];
    if (a?.decision.action !== b?.decision.action || digest(a?.frames) !== digest(b?.frames)) return {
      index, time: b?.before.time ?? a?.before.time, before: a?.decision.action ?? null, after: b?.decision.action ?? null,
      beforeKind: a?.receipt.kind ?? null, afterKind: b?.receipt.kind ?? null,
      beforeReason: a?.decision.reason ?? before.stopped?.stop ?? before.terminal,
      afterReason: b?.decision.reason ?? after.stopped?.stop ?? after.terminal,
      prefixHash: digest(before.trace.slice(0, index).map(row => ({ action: row.decision.action, frames: row.frames }))),
    };
  }
  return null;
}

/** Search a single consumed observation at the SAME played checkpoint. No physical law is removed. */
export function findProofAblation(spec, worldIndex, original, { maxAttempts = 40 } = {}) {
  const attempts = [];
  const checkpoints = original.trace.map((row, index) => ({ row, index }))
    .filter(({ row }) => row.receipt.kind === 'cross' || row.receipt.kind === 'prepare' && row.decision.composition.commands.length > 1).reverse();
  for (const { row, index } of checkpoints) {
    const control = runEpisode(spec, worldIndex, 'universal', {
      prefix: original.trace.slice(0, index), checkpointExplored: spec.budget.states - row.decision.remaining.states,
    });
    if (control.traceHash !== original.traceHash) throw new Error('Unablated checkpoint restoration changed the execution');
    const dated = new Map([[original.initialFrame.ref, original.initialFrame.time], ...original.trace.slice(0, index).flatMap(r => r.frames.map(f => [f.ref, f.time]))]);
    // Keep the current observation intact: withdraw historical temporal evidence.
    const refs = [...new Set(row.decision.predictions.flatMap(p => p.evidence))]
      .filter(ref => dated.get(ref) < row.before.time).reverse();
    for (const ref of refs) {
      if (attempts.length >= maxAttempts) return { changed: false, attempts, reason: 'attempt_limit', maxAttempts };
      const prefix = original.trace.slice(0, index);
      const restored = runEpisode(spec, worldIndex, 'universal', {
        prefix, removedEvidence: [ref], checkpointExplored: spec.budget.states - row.decision.remaining.states,
      });
      const actual = restored.trace[index];
      const changed = actual?.decision.action !== row.decision.action && !!actual?.decision.action;
      attempts.push({ checkpoint: index, removedEvidence: ref, changed,
        newAction: actual?.decision.action ?? null, success: restored.success });
      if (!changed) continue;
      const audited = oracleAuditAblation(spec, worldIndex, original.trace, restored.trace,
        { checkpoint: index, removedEvidence: [ref] });
      return { changed: true, valid: audited.valid, attempts, checkpoint: index, time: row.before.time,
        removedEvidence: [ref], withdrawal: 'one_historical_channel_return', currentObservationPreserved: true, originalAction: row.decision.action, ablatedAction: actual.decision.action,
        originalKind: row.receipt.kind, ablatedKind: actual.receipt.kind, prefixHash: audited.prefixHash,
        samePhysicalPrefix: audited.samePhysicalPrefix, restorationControlIdentical: true, sameRemainingBudget: audited.sameRemainingBudget, noStaleDependency: audited.noStaleDependency,
        targetedConsumedProof: audited.targetedConsumedProof, candidateSuccess: original.success,
        ablatedSuccess: restored.success, extraCommands: restored.commands - original.commands,
        resumedCrossing: restored.trace.slice(index + 1).some(r => r.receipt.crossing?.success),
        continuation: restored };
    }
  }
  return { changed: false, attempts, reason: 'no_single_observation_changed_an_executed_decision' };
}

export function compareScenario(spec, { ablate = false, variants = ['optimistic-v0', 'universal'] } = {}) {
  const worlds = spec.worlds.map((_, index) => {
    const runs = Object.fromEntries(variants.map(variant => [variant, runEpisode(spec, index, variant)]));
    const baseline = runs['optimistic-v0'], candidate = runs.universal;
    const difference = baseline && candidate ? firstDifference(baseline, candidate) : null;
    const ablation = ablate && candidate?.success ? findProofAblation(spec, index, candidate) : null;
    return { world: index, runs, difference, ablation };
  });
  const distinguishability = spec.worlds.length > 1 ? oracleDistinguish(spec) : null;
  return { id: spec.id, family: spec.family, negative: spec.negative, worlds, distinguishability,
    baselineSuccess: worlds.every(w => w.runs['optimistic-v0']?.success),
    candidateSuccess: worlds.every(w => w.runs.universal?.success),
    firstDifference: worlds.find(w => w.difference)?.difference ?? null };
}
