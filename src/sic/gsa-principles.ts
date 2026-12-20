import { quantify, type Truth } from './algebra/inference.ts';

// A small controlled language over observations. Neither author can name
// commands, levels, families or implementations, or waive SIC's own gates.
const predicates = ['isolated', 'current', 'notCommitted', 'repeated', 'witnessed', 'lessTried'] as const;
type Predicate = (typeof predicates)[number];
type Origin = 'human' | 'model';
export function principle(origin: Origin, text: string) {
  const m = /^if ([A-Za-z]+(?: and [A-Za-z]+)*) then (permit|probe)$/.exec(text);
  if (!m || !['human', 'model'].includes(origin)) throw TypeError('Invalid principle');
  const conditions = m[1]!.split(' and ') as Predicate[];
  if (new Set(conditions).size !== conditions.length || conditions.some((k) => !predicates.includes(k)))
    throw TypeError('Invalid evidence');
  return Object.freeze({
    origin,
    text,
    conditions: Object.freeze(conditions),
    conclusion: m[2]!,
    test: (facts: Partial<Record<Predicate, boolean>>) =>
      quantify(
        conditions.map(
          (k): Truth => (facts[k] === undefined ? 'unknown' : facts[k] ? 'supported' : 'refuted'),
        ),
        'all',
      ),
  });
}
// Human constraint from AGENTS.md on already justified series. The
// experimental preference is a separate, falsifiable proposal.
export const preserve = principle('human', 'if current and isolated and notCommitted then permit');
export const alternative = principle('model', 'if witnessed and repeated and lessTried then probe');
