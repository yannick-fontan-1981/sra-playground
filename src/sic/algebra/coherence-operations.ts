import catalogue from '../coherence-patterns.json' with { type: 'json' };
import type { Coherence } from '../coherence-library.ts';
import type { VisibleRelation } from '../expected-coherences.ts';
import { checkBudget, join, row, type Relation } from './relations.ts';

// A rule is a finite conjunctive query. Repeated variables are equality
// constraints. An empty join key is a bounded Cartesian product.
export function coherenceOperations(
  source: string,
  facts: readonly VisibleRelation[],
  id: Coherence,
  limit = 4096,
) {
  checkBudget(limit);
  const rule = catalogue.find((r) => r.id === id);
  if (!source || !rule) return;
  const expressions = rule.si.map((s) => s.split(' '));
  let tuples: Relation = [row({}, source)],
    compared = 0;
  const bound = new Set<string>();
  for (const [predicate, ...vars] of expressions) {
    const evidence = new Set<string>();
    const matches = [];
    for (const f of facts) {
      if (
        f.source !== source ||
        f.terms[0] !== predicate ||
        f.terms.length !== vars.length + 1 ||
        !f.terms.every((v) => typeof v === 'string' && !!v)
      )
        continue;
      const key = JSON.stringify(f.terms);
      if (evidence.has(key)) continue;
      evidence.add(key);
      if (matches.length >= limit) return;
      const fields = Object.fromEntries(vars.map((v, i) => [v, f.terms[i + 1]!]));
      if (vars.every((v, i) => fields[v] === f.terms[i + 1])) matches.push(row(fields, source));
    }
    const keys = vars.filter((k) => bound.has(k));
    const result = join(tuples, matches, keys, limit - compared);
    if (result.status !== 'complete') return;
    compared += result.compared;
    for (const k of vars) bound.add(k);
    tuples = result.rows.filter(({ values: v }) =>
      rule.distinct.every(([a, b]) => !bound.has(a!) || !bound.has(b!) || v[a!] !== v[b!]),
    );
    if (!tuples.length) break;
  }
  return tuples.map(({ values }) => {
    const instantiate = (pattern: string) =>
      pattern.split(' ').map((token, i) => (i ? String(values[token]) : token));
    return {
      id,
      source,
      bindings: values,
      probe: instantiate(rule.essai),
      forecasts: [rule.attente, ...(rule.alternatives ?? [])].map(instantiate),
    };
  });
}
