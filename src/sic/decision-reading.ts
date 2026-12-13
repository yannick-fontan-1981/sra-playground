import { captureContact, contactCandidate } from './contact-observation.ts';
import reviewedContacts from './contact-observation-reviews.json' with { type: 'json' };
import { restoredReading } from './load-join.ts';
import { priorPreviewForm } from './preview-compatibility.ts';
import { captureLoad, loadCandidate, type LoadProof } from './load-reading.ts';
import reviewedLoads from './load-reviews.json' with {type:'json'};
import { priorTerminalForm } from './transfer-contact.ts';
import { priorInputForm } from './choice-input-rationale.ts';
import recoveryReviews from './recovery-budget-reviews.json' with { type: 'json' };
import { circuitReading } from './circuit-reading.ts';
import { sha256Bytes, symbolicDigest } from '../logos-engine/v6-hash.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { captureChoiceRationale, type CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { gripReading } from './grip-reading.ts';
import { remoteIntent } from './remote-intent.ts';
import { observedRelations } from './observed-relations.ts';
import { isReasoningClause, renderSentence, type Clause } from './reasoning-english.ts';
import { exactFieldDigest, explanationPresentation, type FieldInput, type ExplanationPresentation } from './resolution-explanation-migration.ts';
import certificates from './decision-reading-reviews.json' with { type: 'json' };

import { facetGrowthReading } from './facet-growth-reading.ts';
import { nestedPassageReading } from './nested-passage-reading.ts';
import { directionalTrial } from './directional-trial.ts';
import { indicatorTrial } from './indicator-trial.ts';
import reviewedTrials from './probe-reading-reviews.json' with { type: 'json' };
import { temporalReading } from './temporal-reading.ts';
import temporalReviews from './temporal-reading-reviews.json' with { type: 'json' };
import spatialReviews from './spatial-reading-reviews.json' with { type: 'json' };

const contacts = new Set<string>(reviewedContacts);
const loads = new Set<string>(reviewedLoads);
const trials = new Set<string>(reviewedTrials);
const temporal = new Set<string>(temporalReviews);
const spatial = new Set<string>(spatialReviews);
const signed = new Set<string>(certificates);
type Command = { id: number; data?: { x: number; y: number } };
type Fields = Partial<Record<FieldInput['field'], Clause>>;
export type DecisionReading = {
  readonly command: Command;
  readonly fields: Fields;
  readonly trial?: Fields;
  readonly contact?: ReturnType<typeof captureContact>;
  readonly load?: LoadProof;
  readonly comparison?: { readonly before: NativeRows; readonly after: NativeRows; readonly spatial?: boolean };
};
const fingerprint = (rows: NativeRows) => symbolicDigest(rows).slice(0, 16);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// No return, verdict or later action can enter either intent channel.
function intention(choice: CapturedChoiceRationale, command: Command, before: NativeRows) {
  return temporalReading(choice, command, before) ?? facetGrowthReading(choice, command, before) ?? nestedPassageReading(choice, command, before)
    ?? gripReading(choice, command, before) ?? circuitReading(choice, command, before) ?? remoteIntent(choice, command, { frame: before });
}

/** Collect clauses while the uncropped public observations are still available.
 * A crop around the button cannot establish a change in the tool's outline. */
export function captureReading(choice: CapturedChoiceRationale | undefined, receipt: DirectionalReturn,
  before?: NativeRows, after?: NativeRows, frames?: readonly NativeRows[]): DecisionReading | undefined {
  if (choice && before?.length && choice.criterion.startsWith('ordered_contact.')) {
    const contact = captureContact(choice, receipt, before, after, frames);
    if (contact) return { command: { id: receipt.command }, fields: {}, contact };
    return;
  }
  if (choice && before?.length && choice.criterion.startsWith('sequential_carry_detail.')) {
    const load = captureLoad(choice, receipt, before, after, frames);
    if (load) return { command: { id: receipt.command }, fields: {}, load };
    return;
  }
  if (!choice || !before?.length || !/^(remote|panel|input|controls|prepared|replay|circuit|coverage|exchange|facets|nested-passage|lit-route)\./.test(choice.criterion)) return;
  const at = choice.capturedAt, click = receipt.clickPosition;
  if (!at || at.sequence + 1 !== receipt.sequence || at.level !== receipt.fromLevel
    || !at.observationRef.startsWith(receipt.sessionId + ':epoch:' + at.level + ':revision:')
    || !at.observationRef.endsWith(':frame:' + fingerprint(before))
    || (receipt.command === 6) !== !!click) return;
  const command: Command = { id: receipt.command, ...(click && { data: { x: click[0], y: click[1] } }) };
  const trialIntent = directionalTrial(choice,command,before) ?? indicatorTrial(choice,command,before);
  const trial: Fields | undefined = trialIntent && {reason:trialIntent.reason,expectation:trialIntent.expectation};
  const intent = intention(choice, command, before);
  const fields: Fields = { reason: intent?.reason, expectation: intent?.expectation };
  const boundary = receipt.publicBoundary, returned = receipt.nativeCheck?.observationRef;
  let comparison;
  if (after && boundary && returned && frames?.length && boundary.fromState === 'NOT_FINISHED'
    && boundary.state === 'NOT_FINISHED' && boundary.completed === boundary.total && !receipt.restart && !receipt.gameOver
    && receipt.toLevel === at.level && same(frames.at(-1), after)
    && returned === receipt.sessionId + ':epoch:' + at.level + ':revision:' +
      (Number(at.observationRef.split(':revision:').at(-1)?.split(':')[0]) + 1) + ':frame:' + fingerprint(after)) {
    const grip = gripReading(choice, command, before, after)?.result;
    const geometry = temporalReading(choice, command, before, after, frames)?.result
      ?? facetGrowthReading(choice, command, before, after)?.result
      ?? nestedPassageReading(choice, command, before, after)?.result;
    if (trial) trial.result = (directionalTrial(choice,command,before,after,receipt)
      ?? indicatorTrial(choice,command,before,after,receipt))?.result;
    if (grip) comparison = { before, after };
    else if (geometry || trial?.result) comparison = { before, after, spatial: true };
    fields.result = grip ?? geometry ?? observedRelations(choice, command,
      { frame: before, frames: [], level: at.level, levelsCompleted: boundary.completed, state: boundary.fromState },
      { frame: after, frames, level: at.level, levelsCompleted: boundary.total, state: boundary.state }, receipt, false) ?? circuitReading(choice, command, before, after)?.result;
  }
  if (trial || fields.reason || fields.expectation || fields.result) return { command, fields, ...(trial && {trial}), ...(comparison && { comparison }) };
}

/** Bind the original decision, command, clause tree, rendered wording and
 * replaced field. Strip only the replay-specific session prefix. */
export function readingCandidate(input: FieldInput, reading?: DecisionReading) {
  const { field, choice, knownEvidence: refs, gameCode, legacy, returnedRef } = input;
  const clause = reading?.fields[field];
  if (!reading || !clause || !choice?.capturedAt || !refs || !gameCode || !isReasoningClause(clause)
    || !captureChoiceRationale(choice, choice.capturedAt, choice.continuation)) return;
  const at = choice.capturedAt, session = at.observationRef.split(':epoch:')[0];
  if (!session || !refs.has(at.observationRef) || !choice.evidence.every(ref => refs.has(ref))
    || (at.stepIndex > 0 && !choice.continuation)
    || (choice.continuation && !refs.has(choice.continuation.observationRef))) return;
  if (field === 'result' && (!returnedRef || !refs.has(returnedRef) ||
    !returnedRef.startsWith(session + ':epoch:' + at.level + ':revision:') ||
    Number(returnedRef.split(':revision:')[1]?.split(':')[0]) !== Number(at.observationRef.split(':revision:')[1]?.split(':')[0]) + 1)) return;
  const text = renderSentence(clause, input.palette ?? []);
  if (!text || text === legacy || same(clause, choice.goal)) return;
  const payload = JSON.stringify(['sic.reading.v1', gameCode, field, choice, reading.command, clause, text,
    legacy ?? null, field === 'result' ? returnedRef : null], (_, value: unknown) =>
      typeof value === 'string' && value.startsWith(session + ':epoch:') ? value.slice(session.length) : value);
  return { digest: sha256Bytes(new TextEncoder().encode(payload)), text };
}

// The reference campaign and Run have separate action caps. Bind the exact
// remaining action count. Time influences the choice only by being positive.
// A reset result or a later board never enters this signature.
export function recoveryBudgetDigest(input: FieldInput): string | undefined {
  const choice = input.choice;
  if (input.field !== 'reason' || choice?.criterion !== 'recovery.reset.official_loss'
      || !choice.capturedAt || choice.facts.automatic !== true || choice.facts.canUndo !== false
      || choice.facts.canReset !== true || choice.facts.method !== 'reset') return;
  const cause = choice.facts.cause as Record<string,unknown> | undefined;
  if (!cause || cause.sequence !== choice.capturedAt.sequence || cause.state !== 'GAME_OVER'
      || cause.newFatalChoice !== true || !Number.isSafeInteger(cause.remaining) || Number(cause.remaining) <= 0
      || typeof cause.remainingMs !== 'number' || !Number.isFinite(cause.remainingMs) || cause.remainingMs <= 0) return;
  const facts = { ...choice.facts, cause: { ...cause, remainingMs: 1 } };
  return exactFieldDigest({ ...input, choice: { ...choice, facts } });
}

function presentCaptured(input: FieldInput, reading?: DecisionReading): ExplanationPresentation {
  const first = explanationPresentation(input);
  if (first.status === 'composed_qualified' || input.criteria) return first;
  const reset = recoveryBudgetDigest(input);
  if (reset && recoveryReviews.includes(reset)) return { status: 'composed_qualified',
    text: renderSentence(input.clause!, input.palette ?? []), variant: 'recovery-' + reset };
  const digest = exactFieldDigest(input);
  if (digest && signed.has(digest)) return { status: 'composed_qualified', text: renderSentence(input.clause!, input.palette ?? []),
    variant: 'exact-' + digest };
  const candidate = readingCandidate(input, reading);
  return candidate && (signed.has(candidate.digest) || spatial.has(candidate.digest) || temporal.has(candidate.digest))
    ? { status: 'composed_qualified', text: candidate.text, variant: 'reading-' + candidate.digest } : first;
}

// Prefer every current admission. For an equivalent formulation, repeat the
// signed check over the original typed choice. No fallback prose can qualify.
function existingPresentation(input: FieldInput, reading?: DecisionReading): ExplanationPresentation {
  const first = presentCaptured(input,reading), choice = input.choice;
  if (reading?.contact && reading.command.id === reading.contact.command) {
    const proposal = contactCandidate(input, reading.contact, first);
    if (proposal && contacts.has(proposal.digest)) return {
      status: 'composed_qualified', text: proposal.text, variant: 'reading-' + proposal.digest
    };
  }
  if (reading?.load && choice?.facts.command === 'ACTION' + reading.command.id) {
    const proposal = loadCandidate(input,reading.load,first);
    if (proposal && loads.has(proposal.digest)) return {
      status: 'composed_qualified', text: proposal.text, variant: 'reading-' + proposal.digest
    };
  }
  if (first.status === 'composed_qualified' || !choice || input.criteria || !choice.capturedAt ||
    !captureChoiceRationale(choice,choice.capturedAt,choice.continuation)) return first;
  const restored = restoredReading(input);
  if(restored)return restored;
  const prior = priorInputForm(choice) ?? priorTerminalForm(choice) ?? priorPreviewForm(choice);
  if (!prior) return first;
  const key = input.field==='reason' ? 'clause' : input.field==='expectation' ? 'expected' : undefined;
  if (key && !same(input.clause,choice[key])) return first;
  const second = presentCaptured({...input,choice:prior,clause:key ? prior[key] : input.clause},reading);
  return second.status==='composed_qualified' && /^(exact|reading)-[0-9a-f]{64}$/.test(second.variant ?? '') ? second : first;
}

// Keep all earlier admissions ahead of a fresh, independently signed trial.
export function trialCandidate(input:FieldInput, reading?:DecisionReading) {
  if (!reading?.trial || input.criteria) return;
  return readingCandidate(input,{command:reading.command,fields:reading.trial});
}

export function ordinaryPresentation(input:FieldInput,reading?:DecisionReading):ExplanationPresentation {
  const first=existingPresentation(input,reading);
  if (first.status!=='prewritten') return first;
  const offered=trialCandidate(input,reading);
  return offered && trials.has(offered.digest)
    ? {status:'composed_qualified',variant:'reading-'+offered.digest,text:offered.text} : first;
}
