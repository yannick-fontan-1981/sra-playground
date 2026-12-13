import { selectedAlignmentReading } from './selected-alignment-reading.ts';
import { confirmedTransfer, guardedApproach } from './guarded-route-reading.ts';
import { outlineReading } from './outline-reading.ts';
import { routeReading } from './object-route-reading.ts';
import { transferReading } from './transfer-probe-reading.ts';
import { pairReading } from './gravity-pair-reading.ts';
import { passageReading } from './passage-count-reading.ts';
import { squareReading } from './repeated-square-reading.ts';
import { supportReading } from './support-transfer-reading.ts';
import { isolatedReading } from './isolated-readings.ts';
import { previewReading } from './witness-preview-reading.ts';
import { probeReading } from './probe-reading.ts';
import { conciseProjection } from './concise-projection-en.ts';
import { checkBalanceReading } from './check-balance-reading.ts';
import { matchesExplanationFacts, explanationClauseShape, explanationClauseShapeSha256 } from './explanation-match.ts';
export { validExplanationMatch, matchesExplanationFacts, explanationClauseShape, explanationClauseShapeSha256 } from './explanation-match.ts';
import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import { captureChoiceRationale, choiceReasonClause, type CapturedChoiceRationale } from './choice-rationale.ts';
import { trialBoundReading } from './trial-bound-reading.ts';
import { resolutionSentence } from './resolution-language-en.ts';
import { action, site, type Clause } from './reasoning-english.ts';
import type { ResolutionStep } from './resolution-summary.ts';
import { actorPrediction } from './check-actor-en.ts';
import { carryCheck } from './check-carry-en.ts';
import { carryReason } from './reason-carry-en.ts';
import { transitionCheck, transitionReason } from './check-transition-en.ts';
import { conciseChoice } from './concise-choice-en.ts';
import type { OperandPlan } from './operand-composition.ts';
import { portableIsolation } from './portable-isolation.ts';
import isolationRevalidations from './isolation-key-revalidations.json' with { type: 'json' };
import operandRevalidations from './operand-key-revalidations.json' with { type: 'json' };
import repairRevalidations from './field-repair-revalidations.json' with { type: 'json' };
import lot4Revalidations from './exact-field-lot4-ordinary.json' with { type: 'json' };
import lot5Revalidations from './exact-field-lot5-revalidations.json' with { type: 'json' };
import reviewedRevalidations from './exact-field-revalidations.json' with { type: 'json' };
import currentFieldSignatures from './exact-field-lot4-reviews.json' with { type: 'json' };
import fieldSignatures from './exact-field-reviews.json' with { type: 'json' };
import reviews from './choice-rationale-reviewed.json' with { type: 'json' };

export type ExplanationStatus = 'composed_qualified' | 'prewritten' | 'absent';
export type ExplanationField = 'reason' | 'expectation' | 'result';
export interface ExplanationPresentation {
  readonly status: ExplanationStatus;
  readonly text: string;
  readonly variant?: string;
}
type Match = Readonly<Record<string, unknown>>;
interface ReviewedText {
  readonly actionReview?: { readonly phrase?: string; readonly why?: string };
  readonly editorialReview?: {
    readonly schema: string;
    readonly channel: ExplanationField;
    readonly composedTextSha256: string;
  };
}
interface ReviewedVariant extends ReviewedText {
  readonly id: string;
  readonly match: Match;
  /** Explicit in the current registry. Absent only in retained historical fixtures. */
  readonly reasonReviewed?: boolean;
  readonly reviewDocument?: string;
  readonly clauseShapeSha256?: string;
  readonly channels?: Partial<Record<'expectation' | 'result', ReviewedText & { readonly clauseShapeSha256: string }>>;
}
export type BrowserReviewCriteria = Readonly<Record<string, { readonly variants: readonly ReviewedVariant[] }>>;
const browserCriteria = reviews.criteria as unknown as BrowserReviewCriteria;
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** A factual branch and clause shape establish eligibility, not a human reading
 * of every possible binding. Only the separately attested wording can be white.
 * Changing a color, position, continuation or palette requires its own reading;
 * this display gate has no effect on the commands selected by SIC. */
function exactEditorialText(review: ReviewedText | undefined, field: ExplanationField, text: string): boolean {
  const attestation = review?.editorialReview;
  const reviewedText = review?.actionReview?.phrase ?? (field === 'reason' ? review?.actionReview?.why : undefined);
  return attestation?.schema === 'sic.explanation-editorial-review.v1' && attestation.channel === field
    && reviewedText === text && attestation.composedTextSha256 === sha256Bytes(new TextEncoder().encode(text));
}

/** The preceding observation must still resolve to a retained public board/return.
 * A valid-looking reference, or a clause with coordinates, is insufficient. */
function validChoiceEvidence(choice: CapturedChoiceRationale, knownEvidence: ReadonlySet<string>): boolean {
  if (!choice?.capturedAt || !captureChoiceRationale(choice, choice.capturedAt, choice.continuation)) return false;
  if (choice.capturedAt.stepIndex > 0 && !choice.continuation) return false;
  const current = choice.capturedAt.observationRef;
  if (!knownEvidence.has(current)) return false;
  const cited = [...choice.evidence, ...(choice.continuation ? [choice.continuation.observationRef] : [])];
  if (!cited.every(ref => knownEvidence.has(ref))) return false;
  return true;
}
function reviewedExplanationChoices(choice: CapturedChoiceRationale | undefined,
  knownEvidence: ReadonlySet<string>, criteria: BrowserReviewCriteria): readonly ReviewedVariant[] {
  if (!choice || !validChoiceEvidence(choice, knownEvidence)) return [];
  const shape = explanationClauseShapeSha256(choice.clause);
  return criteria[choice.criterion]?.variants.filter(variant => matchesExplanationFacts(choice.facts, variant.match)
    && (!variant.clauseShapeSha256 || variant.clauseShapeSha256 === shape)) ?? [];
}
export function reviewedExplanationChoice(choice: CapturedChoiceRationale | undefined,
  knownEvidence: ReadonlySet<string>, criteria: BrowserReviewCriteria = browserCriteria): ReviewedVariant | undefined {
  return reviewedExplanationChoices(choice, knownEvidence, criteria).find(variant => variant.reasonReviewed !== false);
}

export interface FieldInput {
  readonly field: ExplanationField;
  readonly clause?: Clause;
  readonly legacy?: string;
  readonly choice?: CapturedChoiceRationale;
  readonly knownEvidence?: ReadonlySet<string>;
  readonly palette?: readonly string[];
  readonly criteria?: BrowserReviewCriteria;
  readonly gameCode?: string;
  readonly returnedRef?: string;
  readonly projectedPaths?: ResolutionStep['projectedPaths'];
}

export type ExactFieldSignatures = Readonly<Record<string, Partial<Record<ExplanationField, readonly (string | null)[]>>>>;
const signatures = fieldSignatures as unknown as ExactFieldSignatures;

// Render the conditional bound only for the matching captured Why. This is
// the single text used both for the exact signature and its presentation.
export function exactFieldSentence(clause?: Clause, palette: readonly string[] = [], choice?: CapturedChoiceRationale) {
  return (clause && choice && trialBoundReading(choice, clause, palette))
    ?? resolutionSentence(clause, palette, choice);
}

/** An exact admission is tied to the decision, the rendered sentence and its
 * own legacy counterpart. Session identifiers vary between replays; strip
 * only the validated local prefix, retaining epoch, revision and board hash.
 * Why and Check must not depend on the subsequent result. */
export function exactFieldDigest(input: FieldInput): string | undefined {
  const { gameCode, choice, field, clause, palette, knownEvidence, returnedRef } = input;
  if (!gameCode || !clause || !knownEvidence || !choice?.capturedAt
    || !validChoiceEvidence(choice, knownEvidence)) return;
  const at = choice.capturedAt;
  const scope = /^(.+):epoch:(\d+):revision:(\d+):frame:[0-9a-f]{16}$/.exec(at.observationRef);
  if (!scope || Number(scope[2]) !== at.level || !Number.isSafeInteger(at.sequence) || at.sequence < 0) return;
  if (field === 'result') {
    const next = /^(.+):epoch:(\d+):revision:(\d+):frame:[0-9a-f]{16}$/.exec(returnedRef ?? '');
    if (!returnedRef || !knownEvidence.has(returnedRef) || !next || next[1] !== scope[1]
      || Number(next[3]) !== Number(scope[3]) + 1) return;
  } else {
    if (field === 'reason' && choice.goal && equal(explanationClauseShape(choice.clause), explanationClauseShape(choice.goal))) return;
    if (!equal(clause, field === 'reason' ? choiceReasonClause(choice) : choice.expected)) return;
  }
  const text = exactFieldSentence(clause, palette, choice);
  if (!text || text === input.legacy) return;
  const session = scope[1] + ':epoch:';
  const encoded = JSON.stringify(['exact-field.v1', gameCode, field, choice, clause, text, input.legacy ?? null,
    field === 'result' ? returnedRef : null], (_key, value: unknown) =>
    typeof value === 'string' && value.startsWith(session) ? value.slice(scope[1]!.length) : value);
  return sha256Bytes(new TextEncoder().encode(encoded));
}

/**
 * An alternative reading of a captured plan, including cases in which the
 * native choice has no Check clause. This is independent of the original
 * certificate: no field changes wording until its new digest is approved.
 * Neither a return nor inherited prose is an input to the English producers.
 */
export function planReading(input: FieldInput): { text: string; signature: string } | undefined {
  const {gameCode, choice, field, clause, palette = [], knownEvidence, projectedPaths} = input;
  if (field === 'result' || !gameCode || !knownEvidence || !choice?.capturedAt
    || !validChoiceEvidence(choice, knownEvidence)) return;
  const { observationRef, level, sequence } = choice.capturedAt;
  const scope = /^(.+):epoch:(\d+):revision:(\d+):frame:[0-9a-f]{16}$/.exec(observationRef);
  if (!scope || Number(scope[2]) !== level || !Number.isSafeInteger(sequence) || sequence < 0) return;
  const support = supportReading(choice,field,palette);
  // With no explicit Check the native summary may inherit a reach clause
  // for the stationary actor. Verify that exact anchor before explaining
  // the separate landing. Other readers keep the original clause contract.
  const to = choice.facts.to;
  const inherited = field === 'expectation' && support && choice.criterion === 'actors.test_supported_landing'
    && !choice.expected && Array.isArray(to) ? action('reach',{object:site(to[0]+1,to[1]+1)}) : undefined;
  if (!equal(clause, field === 'reason' ? choiceReasonClause(choice) : choice.expected ?? inherited)) return;
  if (field === 'reason' && choice.goal && equal(explanationClauseShape(choice.clause), explanationClauseShape(choice.goal))) return;
  let text = squareReading(choice,field,palette) ?? support ?? passageReading(choice,field,palette) ?? pairReading(choice,field,palette) ?? isolatedReading(choice,field,palette)
    ?? probeReading(choice, field) ?? previewReading(choice, field) ?? actorPrediction(choice, palette, field) ?? conciseChoice(choice, palette, field)
    ?? checkBalanceReading(choice, palette, field) ?? conciseProjection(choice, palette, field)
    ?? (field === 'expectation' ? carryCheck(choice, palette) ?? transitionCheck(choice, palette)
      : carryReason(choice, palette) ?? transitionReason(choice, palette))
    ?? outlineReading(choice,field,palette)
    ?? routeReading(choice,field,palette)
    ?? transferReading(choice,field,palette)
    ?? (field === 'reason' ? selectedAlignmentReading(choice, palette) : undefined);
  let path;
  if (!text && field === 'expectation' && projectedPaths) {
    text = transitionCheck(choice, palette, projectedPaths);
    path = projectedPaths;
  }
  if (!text || text === input.legacy?.trim()) return;
  const session = scope[1] + ':epoch:';
  const encoded = JSON.stringify(['exact-plan.v1', gameCode, field, choice, clause, path, text, input.legacy ?? null],
    (_key, value: unknown) => typeof value === 'string' && value.startsWith(session) ? value.slice(scope[1]!.length) : value);
  return { text, signature: sha256Bytes(new TextEncoder().encode(encoded)) };
}

// Operand keys serialize the first reference of every preserved site inside
// a JSON string. Check these references against the actual decision before
// stripping their session prefix, just as for the outer evidence array.
// The binding, order, epoch, revision, frame and all other facts stay signed.
function portableOperand(input: FieldInput, choice: CapturedChoiceRationale): FieldInput | undefined {
  const o = choice.facts?.operand as OperandPlan | undefined;
  if (choice.criterion !== 'composition.reuse_operand_at_new_site' || typeof choice.capturedAt.observationRef !== 'string' || !o?.key || !Array.isArray(o.keptRefs)
    || !o.keptRefs.length || !Array.isArray(choice.evidence)) return;
  const prefix = choice.capturedAt.observationRef.split(':epoch:')[0];
  if (!prefix || !o.keptRefs.every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(ref =>
    typeof ref === 'string' && ref.startsWith(prefix + ':epoch:') && choice.evidence.includes(ref)
    && input.knownEvidence?.has(ref)))) return;
  let key: unknown;
  try { key = JSON.parse(o.key); } catch { return; }
  if (!Array.isArray(key) || key.length !== 5 || JSON.stringify(key) !== o.key || key[0] !== o.role
    || !equal(key[2], o.target) || key[3] !== o.steps?.[0]?.input
    || !equal(key[4], o.keptRefs.map(pair => pair[0]))) return;
  key[4] = o.keptRefs.map(pair => pair[0]!.slice(prefix.length));
  const operand = { ...o, key: JSON.stringify(key) };
  return { ...input, choice: { ...choice, facts: { ...choice.facts, operand } } };
}

/** Bind a second reading to the full original proof, including its own
 * channel, captured decision, legacy wording and (only for Observed) return. */
export function guardedRouteReading(input: FieldInput) {
  if (!input.choice || !input.clause || input.field === 'expectation') return;
  const digest = exactFieldDigest(input);
  if (!digest) return;
  const text = input.field === 'reason' ? guardedApproach(input.choice, input.palette ?? [])
    : confirmedTransfer(input.choice, input.clause);
  if (!text || text === input.legacy?.trim()) return;
  const bytes = new TextEncoder().encode(JSON.stringify(['guarded-route.v1', digest, text]));
  return { text, signature: sha256Bytes(bytes) };
}

export function exactFieldPresentation(input: FieldInput, registry: ExactFieldSignatures): ExplanationPresentation | undefined {
  const { gameCode, field, choice } = input;
  if (!gameCode || !choice?.capturedAt || !Object.hasOwn(registry, gameCode)) return;
  const token = registry[gameCode]?.[field]?.[choice.capturedAt.sequence];
  if (!token) return;
  const isolation = (isolationRevalidations as Readonly<Record<string, string>>)[token];
  if (isolation) {
    const bound = portableIsolation(input, choice);
    if (!bound || exactFieldDigest(bound) !== isolation) return;
    return { status: 'composed_qualified', text: resolutionSentence(input.clause, input.palette, choice)!,
      variant: 'exact-' + token };
  }
  const portable = (operandRevalidations as Readonly<Record<string, string>>)[token];
  if (portable) {
    const bound = portableOperand(input, choice);
    if (!bound) return;
    const plan = field === 'result' ? undefined : planReading(bound);
    const digest = field === 'result' ? exactFieldDigest(bound) : plan?.signature;
    if (digest !== portable) return;
    const text = plan?.text ?? resolutionSentence(input.clause, input.palette, choice);
    if (!text || text === input.legacy) return;
    return { status: 'composed_qualified', text, variant: 'exact-' + token };
  }
  const digest = exactFieldDigest(input);
  // An already admitted field can have a second independently reviewed
  // certificate. Both full digests are bound. Removing or replacing the
  // original registry entry also invalidates its revalidation.
  // The bound repair reader adds the click, footprint and ordered prefix.
  // Require both the original certificate and its reviewed successor.
  const boundRepair = choice.criterion === 'field-repair.model-consensus-and-independent-rewrite.v1'
    && (repairRevalidations as Readonly<Record<string, string>>)[token] === digest;
  if (!digest || (token !== digest && !boundRepair
      && (lot4Revalidations as Readonly<Record<string, string>>)[token] !== digest
      && (lot5Revalidations as Readonly<Record<string, string>>)[token] !== digest
      && (reviewedRevalidations as Readonly<Record<string, string>>)[token] !== digest)) {
    const planned = planReading(input);
    const reading = planned?.signature === token ? planned : guardedRouteReading(input);
    if (!reading || reading.signature !== token) return;
    return { status: 'composed_qualified', text: reading.text, variant: 'exact-' + token };
  }

  return { status: 'composed_qualified', text: exactFieldSentence(input.clause, input.palette, choice)!,
    variant: 'exact-' + digest };
}

/** Legacy prose remains visible until this exact source branch and field have an
 * independent review. Structured-but-pending wording never receives approval. */
export function explanationPresentation(input: FieldInput): ExplanationPresentation {
  const { field, clause, legacy, choice, knownEvidence = new Set<string>(), palette = [], criteria = browserCriteria } = input;
  if (!input.criteria) {
    // Preserve prior decisions. A new reading must independently match the
    // entire captured choice, this channel's text and its evidence.
    const exact = exactFieldPresentation(input, signatures)
      ?? exactFieldPresentation(input, currentFieldSignatures);
    if (exact) return exact;
  }
  const text = clause && resolutionSentence(clause, palette, choice);
  const variant = text && reviewedExplanationChoices(choice, knownEvidence, criteria).find(variant => field === 'reason'
    ? variant.reasonReviewed !== false && exactEditorialText(variant, field, text)
    : variant.channels?.[field]?.clauseShapeSha256 === explanationClauseShapeSha256(clause)
      && exactEditorialText(variant.channels[field], field, text));
  const restatement = field === 'reason' && choice?.goal && equal(explanationClauseShape(choice.clause), explanationClauseShape(choice.goal));
  const source = choice && (field === 'reason' ? choiceReasonClause(choice) : field === 'expectation' ? choice.expected : clause);
  if (variant && !restatement && source && equal(clause, source) && text) {
    return { status: 'composed_qualified', text, variant: variant.id };
  }
  if (legacy?.trim()) return { status: 'prewritten', text: legacy.trim() };
  return { status: 'absent', text: 'Structured choice rationale unavailable' };
}
