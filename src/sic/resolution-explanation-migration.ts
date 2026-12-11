import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import { captureChoiceRationale, choiceReasonClause, type CapturedChoiceRationale } from './choice-rationale.ts';
import { resolutionSentence } from './resolution-language-en.ts';
import type { Clause } from './reasoning-english.ts';
import reviewedRevalidations from './exact-field-revalidations.json' with { type: 'json' };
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
const own = (object: unknown, key: string): boolean => object !== null
  && typeof object === 'object' && Object.hasOwn(object, key);
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Same closed fact predicates as the offline admission gate. No text matching. */
export function validExplanationMatch(match: Match, depth = 0): boolean {
  if (!match || typeof match !== 'object' || Array.isArray(match) || depth > 20) return false;
  const keys = Object.keys(match);
  if (!keys.length) return true;
  if (keys.length === 1 && (keys[0] === 'all' || keys[0] === 'any')) {
    const parts = match[keys[0]];
    return Array.isArray(parts) && parts.every(part => validExplanationMatch(part, depth + 1));
  }
  if (keys.length === 1 && keys[0] === 'not') return validExplanationMatch(match.not as Match, depth + 1);
  if (keys.length !== 2 || typeof match.path !== 'string'
    || !/^[a-zA-Z_][a-zA-Z0-9_]*(?:\.[a-zA-Z0-9_]+)*$/.test(match.path)
    || match.path.split('.').some(key => ['__proto__', 'prototype', 'constructor'].includes(key))) return false;
  const op = keys.find(key => key !== 'path')!;
  if (op === 'exists') return typeof match.exists === 'boolean';
  if (op === 'in') return Array.isArray(match.in) && match.in.length > 0;
  if (['gt', 'gte', 'lt', 'lte'].includes(op)) return typeof match[op] === 'number' && Number.isFinite(match[op]);
  return ['eq', 'ne'].includes(op) && match[op] !== undefined;
}
export function matchesExplanationFacts(facts: unknown, match: Match, depth = 0): boolean {
  if (!validExplanationMatch(match, depth)) return false;
  if (!match || typeof match !== 'object' || Array.isArray(match) || depth > 20) return false;
  const keys = Object.keys(match);
  if (!keys.length) return true;
  const single = keys.length === 1 && keys[0];
  if (single === 'all' || single === 'any') {
    const parts = match[single];
    if (!Array.isArray(parts)) return false;
    return single === 'all' ? parts.every(part => matchesExplanationFacts(facts, part, depth + 1))
      : parts.some(part => matchesExplanationFacts(facts, part, depth + 1));
  }
  if (single === 'not') {
    const part = match.not;
    if (!part || typeof part !== 'object' || Array.isArray(part)) return false;
    return !matchesExplanationFacts(facts, part as Match, depth + 1);
  }
  if (keys.length !== 2 || typeof match.path !== 'string'
    || !/^[a-zA-Z_][a-zA-Z0-9_]*(?:\.[a-zA-Z0-9_]+)*$/.test(match.path)
    || match.path.split('.').some(key => ['__proto__', 'prototype', 'constructor'].includes(key))) return false;
  let value = facts;
  for (const key of match.path.split('.')) { value = own(value, key) ? (value as Record<string, unknown>)[key] : undefined; }
  if (own(match, 'exists')) return typeof match.exists === 'boolean' && (value !== null && value !== undefined) === match.exists;
  if (own(match, 'eq')) return match.eq !== undefined && equal(value, match.eq);
  if (own(match, 'ne')) return match.ne !== undefined && !equal(value, match.ne);
  if (own(match, 'in')) return Array.isArray(match.in) && match.in.some(candidate => equal(value, candidate));
  if (typeof value !== 'number' || !Number.isFinite(value)) return false;
  const op = keys.find(key => key !== 'path')!;
  const operand = match[op];
  if (typeof operand !== 'number' || !Number.isFinite(operand)) return false;
  return op === 'gt' ? value > operand : op === 'gte' ? value >= operand : op === 'lt' ? value < operand
    : op === 'lte' ? value <= operand : false;
}

export function explanationClauseShape(clause: unknown): unknown {
  if (typeof clause === 'number') return '<bound-number>';
  if (clause === null || typeof clause !== 'object') return clause;
  if (Array.isArray(clause)) return clause.map(explanationClauseShape);
  const record = clause as Record<string, unknown>;
  return Object.fromEntries(Object.keys(record).sort().filter(key => record[key] !== undefined)
    .map(key => [key, key === 'evidenceActionRef' && typeof record[key] === 'string'
      ? '<bound-evidence-ref>' : explanationClauseShape(record[key])]));
}
export const explanationClauseShapeSha256 = (clause: unknown): string => sha256Bytes(new TextEncoder()
  .encode(JSON.stringify(explanationClauseShape(clause)) ?? '<missing-clause>'));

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
}

export type ExactFieldSignatures = Readonly<Record<string, Partial<Record<ExplanationField, readonly (string | null)[]>>>>;
const signatures = fieldSignatures as unknown as ExactFieldSignatures;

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
  const text = resolutionSentence(clause, palette, choice);
  if (!text || text === input.legacy) return;
  const session = scope[1] + ':epoch:';
  const encoded = JSON.stringify(['exact-field.v1', gameCode, field, choice, clause, text, input.legacy ?? null,
    field === 'result' ? returnedRef : null], (_key, value: unknown) =>
    typeof value === 'string' && value.startsWith(session) ? value.slice(scope[1]!.length) : value);
  return sha256Bytes(new TextEncoder().encode(encoded));
}

export function exactFieldPresentation(input: FieldInput, registry: ExactFieldSignatures): ExplanationPresentation | undefined {
  const { gameCode, field, choice } = input;
  if (!gameCode || !choice?.capturedAt || !Object.hasOwn(registry, gameCode)) return;
  const token = registry[gameCode]?.[field]?.[choice.capturedAt.sequence];
  if (!token) return;
  const digest = exactFieldDigest(input);
  // An already admitted field can have a second independently reviewed
  // certificate. Both full digests are bound. Removing or replacing the
  // original registry entry also invalidates its revalidation.
  if (!digest || (token !== digest && (reviewedRevalidations as Readonly<Record<string, string>>)[token] !== digest)) return;
  return { status: 'composed_qualified', text: resolutionSentence(input.clause, input.palette, choice)!,
    variant: 'exact-' + digest };
}

/** Legacy prose remains visible until this exact source branch and field have an
 * independent review. Structured-but-pending wording never receives approval. */
export function explanationPresentation(input: FieldInput): ExplanationPresentation {
  const { field, clause, legacy, choice, knownEvidence = new Set<string>(), palette = [], criteria = browserCriteria } = input;
  if (!input.criteria) {
    const exact = exactFieldPresentation(input, signatures);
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
