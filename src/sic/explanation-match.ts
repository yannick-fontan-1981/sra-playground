import { sha256Bytes } from '../logos-engine/v6-hash.ts';

type Match = Readonly<Record<string, unknown>>;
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
