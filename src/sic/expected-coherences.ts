import type { Coherence } from './coherence-library.ts';
import catalogue from './coherence-patterns.json' with { type: 'json' };

// Inputs are a projection at one observation. Historical relations have to
// be re-attested there by the reader. No score, strategy, game or outcome.
export type VisibleRelation = { source: string; terms: readonly string[] };
type Bindings = Record<string, string>;
const patterns = catalogue.map((r) => ({ ...r, needs: r.si.map((line) => line.split(' ')) }));
const byId = new Map(patterns.map((r) => [r.id, [r]]));
const bind = (pattern: string, vars: Bindings) => pattern.split(' ').map((v, i) => (i ? vars[v]! : v));
function* matches(
  rule: (typeof patterns)[number],
  index: Map<string, VisibleRelation[]>,
  i = 0,
  vars: Bindings = {},
  evidence: VisibleRelation[] = [],
): Generator<{ vars: Bindings; evidence: VisibleRelation[] }> {
  const part = rule.needs[i];
  if (!part) {
    yield { vars, evidence };
    return;
  }
  const [name, ...args] = part;
  for (const fact of index.get(name!) ?? []) {
    if (args.length + 1 !== fact.terms.length) continue;
    const next = { ...vars };
    if (
      !args.every((v, k) => {
        const value = fact.terms[k + 1]!;
        if (Object.hasOwn(next, v)) return next[v] === value;
        next[v] = value;
        return true;
      })
    )
      continue;
    if (rule.distinct.some((pair) => next[pair[0]!] !== undefined && next[pair[0]!] === next[pair[1]!]))
      continue;
    yield* matches(rule, index, i + 1, next, [...evidence, fact]);
  }
}

/** Lazy so a reader can consume a first witness without expanding all tuples.
 * Alternatives are predictions about a future return, never asserted facts. */
export function* expectedCoherences(source: string, facts: readonly VisibleRelation[], only?: Coherence) {
  if (!source) return;
  const index = new Map<string, VisibleRelation[]>(),
    seen = new Set<string>();
  for (const f of facts) {
    if (f.source !== source || !f.terms.length || ![...f.terms].every((t) => typeof t === 'string' && !!t))
      continue;
    const key = JSON.stringify(f.terms);
    if (seen.has(key)) continue;
    seen.add(key);
    const name = f.terms[0]!;
    const rows = index.get(name) ?? [];
    rows.push(f);
    index.set(name, rows);
  }
  for (const rule of only === undefined ? patterns : (byId.get(only) ?? [])) {
    if (!rule.needs.every((p) => index.has(p[0]!))) continue;
    for (const { vars, evidence } of matches(rule, index)) {
      yield {
        id: rule.id,
        source,
        status: 'possible' as const,
        evidence,
        probe: bind(rule.essai, vars),
        forecasts: [rule.attente, ...(rule.alternatives ?? [])].map((p) => bind(p, vars)),
      };
    }
  }
}

// Select the requested question before expanding any bindings. A weaker
// match (e.g. C01 alongside C08 or C21 alongside C28) must not mask it.
export function expectationFor(id: Coherence, source: string, ...relations: (readonly string[])[]) {
  const facts = relations.map((terms) => ({ source, terms }));
  for (const question of expectedCoherences(source, facts, id)) return question;
}
