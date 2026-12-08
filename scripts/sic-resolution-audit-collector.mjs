import { measureCompletionBars } from '../src/sic/completion-evidence.ts';
import { isCompletionProof, ResolutionHistory } from '../src/sic/resolution-summary.ts';
import { readNativeResolution, readRecordedResolutionReturns, captureDecisionSprites } from '../src/sic/native-resolution.ts';
import { observeDirectionalReturn } from '../src/sic/directional-return.ts';
import { measureContactDiscoveries } from '../src/sic/contact-discoveries.ts';
import { observeLs20Restart } from '../src/sic/recovery.ts';
import { rememberBoardSprites, rememberRoleExperiment } from '../src/sic/sprite-role-ledger.ts';
import { cropReturn } from '../src/logos-engine/v6-public-return-visuals.ts';

const capped = (text, size = 420) => typeof text === 'string' && text ? text.slice(0, size) : undefined;
const compactStep = ({ proof, contactFindings, decisionBoard, ...step }) => ({ ...step, ...(proof ? { proof: { label: proof.label, action: proof.action, afterLabel: proof.afterLabel } } : {}) });
const historyDetailsLimit = 96;
const terms = /\b(?:crate|water|mirror|door|gate|button|pressure plate|platform|enemy|key|furnace|carrier|switch|teleport)\b/gi;

function proofAt(box, before, after) {
  return { before: cropReturn(before.frame, box, 1), after: cropReturn(after.frame, box, 1) };
}

function accessProofAt(access, before, after) {
  const [l, t, r, b] = access.footing, [x, y, u, v] = access.landing;
  return proofAt([Math.min(l, x), Math.min(t, y), Math.max(r, u), Math.max(b, v)], before, after);
}

/** Run the shipped summary model against native tickets. Surface no frame or snapshot in output. */
export function createResolutionAudit() {
  const history = new ResolutionHistory(), pending = [], actions = new Map(), recovery = new Map();
  let session, previous;
  function project(draft, detailed) {
    const { sequence, action, before, next, state, acquired } = draft;
    const publicAction = { sessionId: session, sequence, level: before.level, command: action.id,
      completed: before.levelsCompleted < next.levelsCompleted };
    const native = state.level === before.level && state.phase === 'authorised_not_executed' ? readNativeResolution(state) : null;
    const outcome = acquired ? readNativeResolution(acquired)?.outcome : null;
    const restart = detailed && before.gameCode === 'LS20' && before.level === next.level
      ? observeLs20Restart(before.frame, next.frame, next.frames) : undefined;
    const boundary = before.level !== next.level || before.state !== next.state || !!restart;
    const seed = { sessionId: session, sequence, command: action.id, fromLevel: before.level, toLevel: next.level, frameCount: Math.max(1, next.frames.length),
      ...(action.id === 6 ? { clickPosition: [action.data.x, action.data.y] } : {}),
      ...(restart ? { restart } : {}),
      ...(detailed && native ? { decision: captureDecisionSprites(native, before.frame, boundary ? null : next.frame) } : {}) };
    const receipt = observeDirectionalReturn(seed, before.frame, next.frame, boundary, detailed ? previous : undefined, { before, after: next });
    if (detailed) previous = receipt;
    const discoveries = detailed && !boundary && native?.frameContact && next.palette ? measureContactDiscoveries(before.frame, next.frame,
      next.frames, next.palette, next.availableActionIds.map(id => 'ACTION' + id), native.frameContact) : null;
    const plan = state.trace.findLast(event => event.kind === 'sic_native_plan');
    if (detailed) {
      rememberBoardSprites(before);
      rememberBoardSprites(next);
    }
    const manipulation = detailed && rememberRoleExperiment(before, next, sequence, action.id, native, outcome);
    const gate = native?.explorationTrial?.pressure?.gate;
    const completionEvidence = measureCompletionBars(before.frame, next.frames, publicAction.completed);
    const full = { ...receipt, completionEvidence, ...(discoveries ? { contactDiscoveries: discoveries } : {}),
      explorationTrial: native?.explorationTrial, explorationStep: native?.nextIndex ?? undefined,
      ...(outcome ? { nativeCheck: outcome } : {}),
      ...(manipulation ? { manipulation } : {}),
      ...(gate && !boundary ? { pressureProof: proofAt(gate, before, next) } : {}),
      ...(native?.resourceAccess && !boundary ? { accessProof: accessProofAt(native.resourceAccess, before, next) } : {}) };
    history.capture(full, native, before.frame);
    // One receipt through the same model distinguishes rationale from a title or a pixel-count fallback.
    const detail = new ResolutionHistory();
    detail.observe(publicAction);
    detail.capture(full, native, before.frame);
    const phase = detail.within(session)[0]?.phases[0];
    const bindingRevision = Number(state.proposal?.binding?.observation_ref?.match(/:revision:(\d+):frame:/)?.[1]);
    const prior = [...new Set([...(state.proposal?.sicSituationCard?.evidence ?? []),
      ...(state.proposal?.question?.hypothesis_refs ?? []), ...(state.proposal?.route_refs ?? [])])]
      .filter(ref => typeof ref === 'string')
      .map(ref => Number(ref.match(/:revision:(\d+):frame:/)?.[1]))
      .filter(revision => Number.isFinite(revision) && revision < bindingRevision);
    const card = native?.situationCard;
    const agenda = card?.agenda ?? [];
    const nativeQuestion = capped(native?.question, 240);
    const wanted = capped(native?.objective ?? card?.need, 240);
    const row = { sequence, command: action.id, index: native?.nextIndex ?? null,
      plan: plan?.id ?? native?.proposalRef ?? null, family: plan?.family ?? native?.family ?? null,
      strategy: card?.strategy ?? plan?.strategy ?? null, mode: card?.mode ?? null,
      nativeQuestion, wanted, prior: prior.slice(-8).map(value => value - 1),
      candidates: agenda.filter(item => item.result !== 'selected').length,
      routeSteps: Math.max(native?.steps.length ?? 0, native?.route.length ?? 0),
      outcome: outcome?.reason ?? null, matched: outcome?.matched ?? null, completed: publicAction.completed,
      ...(publicAction.completed ? { returnedFrameCount: receipt.frameCount, onlyNextLevelImage:
        receipt.fromLevel !== receipt.toLevel && receipt.frameCount === 1 } : {}),
      title: capped(phase?.title, 220), why: capped(phase?.rationale), result: capped(phase?.result),
      expected: capped(phase?.expected), evidence: phase?.evidence?.length ?? 0,
      experimentVerdict: outcome?.experimentVerdict ?? null,
      changedPlanAfter: phase?.revision?.action ?? null, completionWitness: !!completionEvidence,
      displayedAlternatives: phase?.alternatives?.length ?? 0, publicResponse: Boolean(phase?.publicResponse),
      measured: !!outcome?.observed || !!receipt.translation || !!receipt.stationary || !!completionEvidence,
      proof: !!phase?.proof, detailed };
    const rows = actions.get(before.level) ?? [];
    rows.push(row);
    actions.set(before.level, rows);
  }

  return {
    issued(state, before, next, action) {
      if (!state.sessionId) return;
      session = state.sessionId;
      const sequence = state.sequence + 1;
      history.observe({ sessionId: session, sequence, level: before.level, command: action.id,
        completed: before.levelsCompleted < next.levelsCompleted });
      pending.push({ sequence, before, next, action, state });
      if (pending.length > historyDetailsLimit) project(pending.shift(), false);
    },
    settled(state) {
      if (state.status === 'stopped' && state.sessionId === session && state.reason) history.recordStop(session, state.level, state.reason);
      const last = pending.at(-1);
      if (last && !last.acquired && state.sessionId === session && last.sequence === state.sequence
        && state.actions === last.sequence && state.status !== 'error') {
        last.acquired = state;
        for (const effect of readRecordedResolutionReturns(state)) {
          const action = effect.action === last.sequence ? last : pending.find(draft => draft.sequence === effect.action);
          history.recordEffects(session, [effect], action ? { action: action.sequence, before: action.before.frame,
            frames: action.next.frames.length ? action.next.frames : [action.next.frame] } : undefined);
        }
      }
    },
    recovered(state, method, level) {
      if (!state.sessionId || !state.reason) return;
      const list = recovery.get(level) ?? [];
      list.push({ sequence: state.sequence, method, reason: state.reason });
      recovery.set(level, list);
      history.recordRecovery(state.sessionId, level, state.sequence, method, state.reason);
    },
    finish(level) {
      while (pending.length) project(pending.shift(), true);
      const visible = history.within(session).find(item => item.level === level);
      const rows = actions.get(level) ?? [];
      const timelineByAction = new Map(visible?.timeline.map(item => [item.action, item]));
      for (const row of rows) {
        const step = timelineByAction.get(row.sequence);
        row.decisionWitness = Boolean(step?.decisionBoard);
        if (row.completed && step?.proof?.focus?.length) row.completionFocus = step.proof.focus.map(({ label }) => label);
        if (step?.decisionBoard) row.decisionFocusLabels = step.decisionBoard.focus.map(site => site.label);
        row.evidence = step?.evidence?.length ?? 0;
        row.changedPlanAfter = step?.revision?.action ?? null;
        row.citedActions = (step?.evidence ?? []).filter(ref => ref.action !== null).map(ref => [ref.level, ref.action]);
        const primary = step?.evidence?.find(ref => ref.primary && ref.action !== null);
        if (primary) row.primaryCitedAction = primary.action;
        row.unlinkedObservations = row.evidence - row.citedActions.length;
        if (step?.completed && step.proof?.label === 'Last observed arrangement') row.lastObservedArrangement = true;
        if (step?.completed && isCompletionProof(step.proof?.label)) {
          row.completionWitness = true;
          row.completionFrame = step.proof.afterLabel ?? null;
          row.finishingImage = step.proof.label === 'Submitted arrangement' ? 'submission'
            : step.proof.caption || step.possibleWinningCondition ? 'reaction' : 'animation';
          row.proof = true;
        }
        if (step?.proof?.label === 'Level transition' && step.proof.action === row.sequence) {
          row.transitionFrames = [step.proof.beforeLabel, step.proof.afterLabel];
        }
        if (step?.projectedPaths?.paths?.length) {
          row.projectedMoves = step.projectedPaths.paths.map(path => path.length - 1);
        }
        if (step?.proof?.label === 'Observed comparison' && step.proof.action === row.sequence) {
          row.comparisonFrame = step.proof.afterLabel ?? null;
          row.proof = true;
        }
        if (step?.proof?.label === 'Observed animation' && step.proof.action === row.sequence) {
          row.animationFrame = step.proof.afterLabel ?? null;
          row.animationWitness = true;
          if (row.completed && !row.finishingImage) row.finishingImage = 'reaction';
          row.proof = true;
        }
        if (step?.recordedEffect) {
          row.result = capped(step.result);
          row.recordedEffect = true;
          row.measured = true;
        }
      }
      const phases = visible?.phases.map(compactStep) ?? [];
      const lexicon = [...new Set(phases.flatMap(phase => [phase.title, phase.rationale, phase.result]
        .flatMap(part => part?.match(terms)?.map(word => word.toLowerCase()) ?? [])))].sort();
      const { timeline, ...compact } = visible ?? {};
      return { summary: visible ? { ...compact, phases, timelineCount: timeline?.length } : null, rows, lexicon, recoveries: recovery.get(level) ?? [] };
    },
  };
}
