/** Exact semantic-variant admission. Missing, stale or malformed reviews fail closed. */
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const registryPath = new URL('./sic-choice-rationale-reviewed.json', import.meta.url);
const registry = existsSync(registryPath) ? JSON.parse(readFileSync(registryPath, 'utf8')) : { criteria: {}, pending: {} };
export const reviewedChoiceCriteria = Object.freeze(registry.criteria ?? {});
export const pendingChoiceCriteria = Object.freeze(registry.pending ?? {});
const operators = new Set(['eq', 'ne', 'in', 'exists', 'gt', 'gte', 'lt', 'lte']);
const own = (object, key) => object !== null && typeof object === 'object' && Object.hasOwn(object, key);
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Additional branch restriction for an independently reviewed rendered clause.
 * Bound numbers (positions, colors, counts and command identifiers) are parameters;
 * predicates, tense, negation, logical relations and every optional clause stay in
 * the shape. This fingerprint narrows a review; it never supplies a causal review.
 */
export function choiceClauseShape(clause) {
  if (typeof clause === 'number') return '<bound-number>';
  if (clause === null || typeof clause !== 'object') return clause;
  if (Array.isArray(clause)) return clause.map(choiceClauseShape);
  return Object.fromEntries(Object.keys(clause).sort().filter(key => clause[key] !== undefined)
    .map(key => [key, key === 'evidenceActionRef' && typeof clause[key] === 'string'
      ? '<bound-evidence-ref>' : choiceClauseShape(clause[key])]));
}
export const choiceClauseShapeSha256 = clause => createHash('sha256')
  .update(JSON.stringify(choiceClauseShape(clause)) ?? '<missing-clause>').digest('hex');

export function validReviewMatch(match, depth = 0) {
  if (!match || typeof match !== 'object' || Array.isArray(match) || depth > 20) return false;
  const keys = Object.keys(match);
  if (!keys.length) return true; // Explicitly reviewed whole criterion; never a criterion-name wildcard.
  if (keys.length === 1 && ['all', 'any'].includes(keys[0])) return Array.isArray(match[keys[0]])
    && match[keys[0]].every(part => validReviewMatch(part, depth + 1));
  if (keys.length === 1 && keys[0] === 'not') return validReviewMatch(match.not, depth + 1);
  if (keys.length !== 2 || !own(match, 'path')) return false;
  if (typeof match.path !== 'string' || !/^[a-zA-Z_][a-zA-Z0-9_]*(?:\.[a-zA-Z0-9_]+)*$/.test(match.path)
    || match.path.split('.').some(key => ['__proto__', 'prototype', 'constructor'].includes(key))) return false;
  const op = keys.find(key => key !== 'path');
  if (!operators.has(op)) return false;
  if (op === 'exists') return typeof match.exists === 'boolean';
  if (op === 'in') return Array.isArray(match.in) && match.in.length > 0;
  if (['gt', 'gte', 'lt', 'lte'].includes(op)) return typeof match[op] === 'number' && Number.isFinite(match[op]);
  return match[op] !== undefined;
}
function pathValue(facts, path) {
  let value = facts;
  for (const key of path.split('.')) {
    if (!own(value, key)) return { found: false, value: undefined };
    value = value[key];
  }
  return { found: value !== null && value !== undefined, value };
}
export function matchesReviewedFacts(facts, match) {
  if (!validReviewMatch(match)) return false;
  const apply = part => {
    if (!Object.keys(part).length) return true;
    if (part.all) return part.all.every(apply);
    if (part.any) return part.any.some(apply);
    if (part.not) return !apply(part.not);
    const { value, found } = pathValue(facts, part.path);
    if (own(part, 'exists')) return found === part.exists;
    if (own(part, 'eq')) return equal(value, part.eq);
    if (own(part, 'ne')) return !equal(value, part.ne);
    if (own(part, 'in')) return part.in.some(candidate => equal(value, candidate));
    if (typeof value !== 'number' || !Number.isFinite(value)) return false;
    if (own(part, 'gt')) return value > part.gt;
    if (own(part, 'gte')) return value >= part.gte;
    if (own(part, 'lt')) return value < part.lt;
    return value <= part.lte;
  };
  return apply(match);
}
const fileHashes = new Map();
function currentHash(path) {
  if (!fileHashes.has(path)) {
    const location = new URL('../' + path, import.meta.url);
    fileHashes.set(path, existsSync(location) ? createHash('sha256').update(readFileSync(location)).digest('hex') : null);
  }
  return fileHashes.get(path);
}
export function findReviewedChoice(choice, criteria = reviewedChoiceCriteria) {
  if (!choice || !own(criteria, choice.criterion)) return null;
  const entry = criteria[choice.criterion];
  if (!Array.isArray(entry?.variants)) return null;
  for (const variant of entry.variants) {
    if (variant.reviewed !== true || !Array.isArray(variant.tests) || !variant.tests.length
      || !variant.actionReview?.sourceSha || !variant.actionReview?.game
      || !Number.isSafeInteger(variant.actionReview?.sequence)
      || !matchesReviewedFacts(choice.facts, variant.match)) continue;
    if (variant.clauseShapeSha256 !== undefined && (!/^[0-9a-f]{64}$/.test(variant.clauseShapeSha256)
      || choiceClauseShapeSha256(choice.clause) !== variant.clauseShapeSha256)) continue;
    if (!Array.isArray(variant.sourceFingerprints)
      || variant.sourceFingerprints.some(source => typeof source.path !== 'string'
        || !/^(src|scripts)\/[a-zA-Z0-9_./-]+$/.test(source.path) || source.path.includes('..')
        || currentHash(source.path) !== source.sha256)) continue;
    return { criterion: choice.criterion, variant: variant.id, catalogue: variant.catalogue,
      tests: variant.tests, reviewDocument: variant.reviewDocument, sourceFingerprints: variant.sourceFingerprints,
      ...(variant.clauseShapeSha256 ? { clauseShapeSha256: variant.clauseShapeSha256 } : {}),
      actionReview: { sourceSha: variant.actionReview.sourceSha, game: variant.actionReview.game,
        level: variant.actionReview.level, sequence: variant.actionReview.sequence } };
  }
  return null;
}
