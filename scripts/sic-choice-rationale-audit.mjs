/** Read-only, fail-closed audit of the decision facts and the actual Full timeline. */
import { appendFileSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { ResolutionHistory } from '../src/sic/resolution-summary.ts';
import { readNativeResolution, readRecordedResolutionReturns, readResolutionStop, captureDecisionSprites } from '../src/sic/native-resolution.ts';
import { observeDirectionalReturn, samplePublicAnimation } from '../src/sic/directional-return.ts';
import { measureCompletionBars } from '../src/sic/completion-evidence.ts';
import { measureContactDiscoveries } from '../src/sic/contact-discoveries.ts';
import { rememberBoardSprites, rememberRoleExperiment } from '../src/sic/sprite-role-ledger.ts';
import { cropReturn } from '../src/logos-engine/v6-public-return-visuals.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { observeLs20Restart } from '../src/sic/recovery.ts';
const choiceGrammar = await import('../src/sic/choice-rationale.ts').catch(error => {
  if (error.code === 'ERR_MODULE_NOT_FOUND') return null;
  throw error;
});
const messageForAllMissing = readFileSync(new URL('../src/sic/panel.ts', import.meta.url), 'utf8')
  .includes('if (!why && full)');

// A criterion is admitted only after its source rule and counterfactual fixtures have
// been reviewed. A bound color, coordinate or action number is never certification.
export const reviewedChoiceCriteria = Object.freeze({});
export const auditCountKeys = Object.freeze(['actions','unavailable','missingWhy','restatedPlan','missingChoice',
  'invalidChoice','untraceableEvidence','futureEvidence','foreignEvidence','unreviewed','qualified','gaps']);
export const emptyAuditCounts = () => Object.fromEntries(auditCountKeys.map(key => [key, 0]));
const clone = value => value === undefined ? undefined : structuredClone(value);
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const normalizeText = text => (text ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
function semanticShape(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(semanticShape);
  if (['site','reference','input'].includes(value.kind)) return { kind: value.kind };
  return Object.fromEntries(Object.entries(value).filter(([key]) => !['ink','location','origin','instrument'].includes(key))
    .map(([key, field]) => [key, semanticShape(field)]));
}
export function parseObservationRef(ref) {
  const match = typeof ref === 'string' && /^(.*):epoch:(\d+):revision:(\d+):frame:(.+)$/.exec(ref);
  return match ? { session: match[1], epoch: Number(match[2]), revision: Number(match[3]), frame: match[4] } : undefined;
}
function primitiveFacts(value, depth = 0) {
  if (depth > 16) return false;
  if (value === null || ['string','boolean'].includes(typeof value)) return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (Array.isArray(value)) return value.every(item => primitiveFacts(item, depth + 1));
  return value && typeof value === 'object' && Object.values(value).every(item => primitiveFacts(item, depth + 1));
}
export function auditChoice({ step, decision, rawChoice, decisionRef, knownEvidence = new Set(), palette = [],
  reviewedCriteria = reviewedChoiceCriteria, projectionError, acquired = true, allMissingMessage = false }) {
  const reasons = [];
  const render = clause => { try { return resolutionSentence(clause, palette); }
    catch (error) { projectionError ??= String(error); return undefined; } };
  const plan = render(step?.reasoning?.goal);
  const why = render(step?.reasoning?.why);
  const choice = decision?.resolutionEvidence?.choice ?? decision?.choice;
  const sourceChoice = choice ?? rawChoice;
  const currentRef = choice?.capturedAt?.observationRef ?? decisionRef;
  const current = parseObservationRef(currentRef);
  const unavailable = Boolean(!why && (allMissingMessage || step?.rationale));
  const missingWhy = !why;
  const restatedPlan = Boolean(why && plan && (normalizeText(why) === normalizeText(plan)
    || JSON.stringify(semanticShape(step?.reasoning?.why)) === JSON.stringify(semanticShape(step?.reasoning?.goal))));
  const missingChoice = !choice;
  const invalidChoice = Boolean(rawChoice && !choice) || Boolean(choice && (choice.schema !== 'sic.choice.v1' || !choice.criterion || !choice.clause
    || !choice.facts || typeof choice.facts !== 'object' || !Object.keys(choice.facts).length
    || !primitiveFacts(choice.facts) || !Array.isArray(choice.evidence) || !choice.evidence.length));
  let futureEvidence = false, foreignEvidence = false, untraceableEvidence = false;
  const refs = Array.isArray(sourceChoice?.evidence) ? [...sourceChoice.evidence] : [];
  if (choice?.continuation?.observationRef) refs.push(choice.continuation.observationRef);
  for (const ref of refs) {
    const parsed = parseObservationRef(ref);
    if (!parsed || !current) { untraceableEvidence = true; continue; }
    if (parsed.session !== current.session) foreignEvidence = true;
    if (parsed.revision > current.revision || parsed.epoch > current.epoch) futureEvidence = true;
    if (ref !== currentRef && !knownEvidence.has(ref)) untraceableEvidence = true;
  }
  const reviewed = choice && Object.hasOwn(reviewedCriteria, choice.criterion) && reviewedCriteria[choice.criterion];
  const unreviewed = !reviewed;
  for (const [condition, reason] of [[unavailable,'structured_choice_rationale_unavailable'],[missingWhy,'missing_why'],
    [restatedPlan,'plan_restatement'],[missingChoice,'source_choice_not_retained'],[invalidChoice,'invalid_source_choice'],
    [futureEvidence,'future_evidence'],[foreignEvidence,'foreign_session_evidence'],
    [untraceableEvidence,'untraceable_evidence'],[unreviewed,'criterion_semantics_not_reviewed'],
    [Boolean(projectionError),'summary_projection_error'],[!acquired,'return_not_acquired']]) if (condition) reasons.push(reason);
  const sourceClause = choice && (choiceGrammar?.choiceReasonClause ? choiceGrammar.choiceReasonClause(choice) : choice.clause);
  if (choice && why && render(sourceClause) !== why) reasons.push('source_clause_differs_from_rendered_why');
  if (choice?.capturedAt?.stepIndex > 0 && !choice.continuation) reasons.push('continuation_return_not_retained');
  const qualified = reasons.length === 0;
  return { status: qualified ? 'qualified' : 'gap', qualified, reasons, plan: plan ?? null, why: why ?? null,
    criterion: choice?.criterion ?? null, review: reviewed || null,
    unavailable, missingWhy, restatedPlan, missingChoice, invalidChoice, untraceableEvidence,
    futureEvidence, foreignEvidence, unreviewed };
}
export function summarizeAudits(rows) {
  const counts = emptyAuditCounts();
  for (const row of rows) {
    if (row.kind !== 'action') continue;
    counts.actions++;
    for (const key of auditCountKeys) if (!['actions','gaps'].includes(key)) counts[key] += Number(Boolean(row.audit?.[key]));
    counts.gaps += Number(!row.audit?.qualified);
  }
  return counts;
}

export class ChoiceRationaleRecorder {
  constructor({ code, sourceSha, instrumentationSha, journalPath }) {
    Object.assign(this, { code, sourceSha, instrumentationSha, journalPath });
    this.history = new ResolutionHistory();
    this.drafts = new Map(); this.knownEvidence = new Set(); this.sequence = 0; this.auditMs = 0;
    this.eventHash = createHash('sha256'); this.previousReceipt = undefined; this.lastState = null;
    this.stopKeys = new Set(); this.events = [];
  }
  write(value) {
    appendFileSync(this.journalPath, JSON.stringify({ schema: 'sic.choice-audit-event.v1', code: this.code, game: this.code,
      sourceSha: this.sourceSha, instrumentationSha: this.instrumentationSha, ...value }) + '\n');
  }
  prepared(state, action, before) {
    const started = performance.now();
    let decision = null, projectionError;
    try { if (state.level === before.level && state.phase === 'authorised_not_executed') decision = clone(readNativeResolution(state)); }
    catch (error) { projectionError = String(error); }
    const index = decision?.nextIndex ?? state.trace.findLast(item => item.kind === 'before_guard' && item.admitted)?.index;
    const selectedStep = Number.isSafeInteger(index) ? state.proposal?.steps?.[index] : undefined;
    const guard = state.trace.findLast(item => item.kind === 'before_guard' && item.admitted);
    const decisionRef = decision?.resolutionEvidence?.choice?.capturedAt?.observationRef
      ?? guard?.observation_ref ?? (index > 0 ? decision?.outcome?.observationRef : undefined)
      ?? state.proposal?.binding?.observation_ref;
    if (decisionRef) this.knownEvidence.add(decisionRef);
    const draft = { sequence: state.sequence + 1, sessionId: state.sessionId, level: before.level,
      action: clone(action), before, decision, decisionRef, rawChoice: clone(selectedStep?.resolutionExplanation?.choice),
      availableDecision: clone({ sequence: state.sequence, level: state.level, phase: state.phase, lastDecision: state.lastDecision,
        proposal: state.proposal, trace: state.trace }),
      projectionError, knownEvidence: new Set(this.knownEvidence) };
    this.auditMs += performance.now() - started;
    return draft;
  }
  executed(draft, after) {
    const started = performance.now();
    draft.after = after; this.drafts.set(draft.sequence, draft); this.sequence = draft.sequence;
    this.history.observe({ sessionId: draft.sessionId, sequence: draft.sequence, level: draft.level,
      command: draft.action.id, completed: after.levelsCompleted > draft.before.levelsCompleted });
    this.eventHash.update(JSON.stringify(['action', draft.action, after.frame, after.frames, after.level, after.levelsCompleted, after.state]));
    this.write({ kind: 'executed', sequence: draft.sequence, level: draft.level, sessionId: draft.sessionId,
      command: draft.action, decisionRef: draft.decisionRef, decision: draft.decision, rawChoice: draft.rawChoice,
      availableDecision: draft.availableDecision, projectionError: draft.projectionError,
      before: draft.before, after, knownEvidence: [...draft.knownEvidence] });
    this.auditMs += performance.now() - started;
  }
  capture(draft, state) {
    const { before, after, decision, action, sequence, sessionId } = draft;
    let outcome = null;
    try { outcome = readNativeResolution(state)?.outcome ?? null; }
    catch (error) { draft.projectionError ??= String(error); }
    // The host emits once before advance. Its retained native action count is still
    // older then; do not capture that state as the real return of this command.
    if (state.sessionId !== sessionId || state.sequence !== sequence || state.actions !== sequence) return false;
    draft.acquired = true;
    draft.acquiredState = clone({ sequence: state.sequence, level: state.level, phase: state.phase,
      reason: state.reason, status: state.status, trace: state.trace });
    const restart = before.gameCode === 'LS20' && before.level === after.level
      ? observeLs20Restart(before.frame, after.frame, after.frames) : undefined;
    const boundary = before.level !== after.level || before.state !== after.state || Boolean(restart);
    try {
      rememberBoardSprites(before); rememberBoardSprites(after);
      const gate = decision?.explorationTrial?.pressure?.gate;
      const access = decision?.resourceAccess;
      const bounds = access && [Math.min(access.footing[0], access.landing[0]), Math.min(access.footing[1], access.landing[1]),
        Math.max(access.footing[2], access.landing[2]), Math.max(access.footing[3], access.landing[3])];
      const discoveries = !boundary && decision?.frameContact && after.palette
        ? measureContactDiscoveries(before.frame, after.frame, after.frames, after.palette,
          after.availableActionIds.map(id => `ACTION${id}`), decision.frameContact) : null;
      const manipulation = rememberRoleExperiment(before, after, sequence, action.id, decision, outcome);
      const receipt = observeDirectionalReturn({ sessionId, sequence, command: action.id, fromLevel: before.level, toLevel: after.level,
        ...(action.id === 6 ? { clickPosition: [action.data.x, action.data.y] } : {}),
        restart, frameCount: Math.max(1, after.frames.length), animation: samplePublicAnimation(after.frames),
        completionEvidence: measureCompletionBars(before.frame, after.frames, after.levelsCompleted > before.levelsCompleted),
        decision: decision ? captureDecisionSprites(decision, before.frame, boundary ? null : after.frame) : undefined,
        explorationTrial: decision?.explorationTrial, explorationStep: decision?.nextIndex ?? undefined,
        ...(outcome ? { nativeCheck: outcome } : {}), ...(manipulation ? { manipulation } : {}),
        ...(discoveries ? { contactDiscoveries: discoveries } : {}),
        ...(!boundary && gate ? { pressureProof: { before: cropReturn(before.frame, gate, 1), after: cropReturn(after.frame, gate, 1) } } : {}),
        ...(!boundary && bounds ? { accessProof: { before: cropReturn(before.frame, bounds, 1), after: cropReturn(after.frame, bounds, 1) } } : {}),
      }, before.frame, after.frame, boundary, this.previousReceipt, { before, after });
      draft.receipt = receipt; this.previousReceipt = receipt;
      this.history.capture(receipt, decision, before.frame, after.frame);
      if (outcome?.observationRef) this.knownEvidence.add(outcome.observationRef);
    } catch (error) { draft.projectionError ??= String(error); }
    this.write({ kind: 'acquired', sequence, level: draft.level, receipt: draft.receipt,
      acquiredState: draft.acquiredState, projectionError: draft.projectionError });
    return true;
  }
  onState(state) {
    const started = performance.now(); this.lastState = state;
    const draft = this.drafts.get(state.sequence);
    if (draft && !draft.acquired) this.capture(draft, state);
    if (state.sessionId && state.actions === state.sequence) {
      try {
        const effects = readRecordedResolutionReturns({ sessionId: state.sessionId, sequence: state.sequence, trace: state.trace });
        for (const effect of effects) {
          const source = this.drafts.get(effect.action);
          this.history.recordEffects(state.sessionId, [effect], source ? { action: source.sequence, before: source.before.frame,
            frames: source.after.frames.length ? source.after.frames : [source.after.frame], settled: source.after.frame } : undefined);
          if (effect.observationRef) this.knownEvidence.add(effect.observationRef);
        }
      } catch (error) { this.write({ kind: 'projection-error', sequence: state.sequence, error: String(error) }); }
    }
    if (state.status === 'stopped' && state.sessionId && state.reason) {
      this.history.recordStop(state.sessionId, state.level, state.reason, readResolutionStop(state));
      const key = `${state.sessionId}:${state.level}:${state.sequence}:${state.reason}`;
      if (!this.stopKeys.has(key)) {
        this.stopKeys.add(key);
        this.write({ kind: 'stop', sessionId: state.sessionId, level: state.level, sequence: state.sequence,
          reason: state.reason, decision: clone(readNativeResolution(state)), trace: clone(state.trace) });
        this.eventHash.update(JSON.stringify(['stop', state.level, state.sequence, state.reason]));
      }
    }
    this.auditMs += performance.now() - started;
  }
  recovery(method, state, before, after) {
    const started = performance.now();
    this.history.recordRecovery(state.sessionId, state.level, state.sequence, method, state.reason);
    const value = { kind: 'recovery', operation: method, sessionId: state.sessionId, sequence: state.sequence,
      level: before.level, reason: state.reason, before, after, decision: clone(readNativeResolution(state)),
      availableDecision: clone({ proposal: state.proposal, trace: state.trace }),
      audit: { qualified: false, status: 'gap', reasons: ['recovery_choice_not_structured'], missingWhy: true, unreviewed: true } };
    this.write(value); this.events.push(value);
    this.eventHash.update(JSON.stringify([method, after.frame, after.frames, after.level, after.levelsCompleted, after.state]));
    this.auditMs += performance.now() - started;
  }
  finalize(state) {
    this.onState(state);
    const levels = this.history.within(state.sessionId);
    const timeline = new Map(levels.flatMap(level => level.timeline.map(step => [step.action, step])));
    const rows = [];
    for (const draft of this.drafts.values()) {
      const step = timeline.get(draft.sequence);
      const audit = auditChoice({ ...draft, step, palette: draft.before.palette ?? [], acquired: !!draft.acquired, allMissingMessage: messageForAllMissing });
      const row = { kind: 'action', sessionId: draft.sessionId, sequence: draft.sequence, level: draft.level,
        command: draft.action, family: draft.decision?.family ?? draft.receipt?.nativeCheck?.family ?? null,
        strategy: draft.decision?.reasoningContext?.strategy ?? null, decisionRef: draft.decisionRef,
        decision: draft.decision, rawChoice: draft.rawChoice, availableDecision: draft.availableDecision,
        receipt: draft.receipt, acquiredState: draft.acquiredState, summary: step,
        publicBefore: draft.before, publicAfter: draft.after, audit, projectionError: draft.projectionError };
      rows.push(row); this.write(row);
    }
    const rationaleAudit = { ...summarizeAudits(rows), operations: rows.length + this.events.length,
      recoveryEvents: this.events.length, recoveryGaps: this.events.filter(event => !event.audit.qualified).length,
      timelineActions: levels.reduce((sum, level) => sum + level.timeline.length, 0),
      coverageComplete: rows.length === state.actionCount && rows.every(row => row.summary),
      levelCoverage: levels.map(level => ({ level: level.level, actions: level.actions, timeline: level.timeline.length,
        stoppedAt: level.stoppedAt, stop: level.stop, completedAt: level.completedAt })) };
    this.write({ kind: 'audit-summary', rationaleAudit, eventTrace: this.eventHash.copy().digest('hex'), auditMs: Math.round(this.auditMs) });
    return { rationaleAudit, eventTrace: this.eventHash.copy().digest('hex'), auditMs: Math.round(this.auditMs) };
  }
}

/** Recover a complete denominator even when the watchdog killed the child mid-prefix. */
export function finishAuditJournal(journalPath, detailsPath, code, result) {
  const events = existsSync(journalPath) ? readFileSync(journalPath, 'utf8').trim().split('\n').filter(Boolean).map(line => JSON.parse(line)) : [];
  const selected = events.filter(event => event.code === code);
  const executed = new Map(), acquired = new Map(), final = new Map();
  for (const event of selected) {
    if (event.kind === 'executed') executed.set(event.sequence, event);
    if (event.kind === 'acquired') acquired.set(event.sequence, event);
    if (event.kind === 'action') final.set(event.sequence, event);
  }
  const rows = [];
  for (const [sequence, execution] of executed) {
    let row = final.get(sequence);
    if (!row) {
      const returned = acquired.get(sequence);
      const audit = auditChoice({ decision: execution.decision, rawChoice: execution.rawChoice,
        decisionRef: execution.decisionRef, knownEvidence: new Set(execution.knownEvidence),
        palette: execution.before.palette ?? [], acquired: Boolean(returned), projectionError: execution.projectionError, allMissingMessage: messageForAllMissing });
      audit.reasons.push('campaign_ended_before_final_summary'); audit.qualified = false; audit.status = 'gap';
      row = { ...execution, kind: 'action', command: execution.command, receipt: returned?.receipt,
        acquiredState: returned?.acquiredState, publicBefore: execution.before, publicAfter: execution.after,
        family: execution.decision?.family ?? null, audit };
    }
    rows.push(row);
    appendFileSync(detailsPath, JSON.stringify(row) + '\n');
  }
  const others = selected.filter(event => ['recovery','stop','projection-error'].includes(event.kind));
  for (const event of others) appendFileSync(detailsPath, JSON.stringify(event) + '\n');
  const last = selected.findLast(event => event.kind === 'audit-summary');
  const rationaleAudit = last?.rationaleAudit ?? { ...summarizeAudits(rows),
    operations: rows.length + others.filter(event => event.kind === 'recovery').length,
    recoveryEvents: others.filter(event => event.kind === 'recovery').length,
    recoveryGaps: others.filter(event => event.kind === 'recovery' && !event.audit?.qualified).length,
    coverageComplete: false, timelineActions: null };
  const summary = { schema: 'sic.choice-audit.v1', code, game: code, kind: 'audit-summary', rationaleAudit,
    interrupted: !last, reason: result.reason ?? null, eventTrace: last?.eventTrace ?? null };
  appendFileSync(detailsPath, JSON.stringify(summary) + '\n');
  return { rationaleAudit, ...(last ? { eventTrace: last.eventTrace, auditMs: last.auditMs } : {}) };
}
