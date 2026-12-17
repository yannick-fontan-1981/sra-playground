import { canonical, compareUnicode } from '../../logos-engine/canonical.ts';
import { checkBudget } from './relations.ts';
import { infer, quantify, truth, type Atom, type Evidence, type Rule } from './inference.ts';
import type { Fields } from './terms.ts';

// Projection to the original receipts is essential. Closed-world conclusions
// must be recomputed even on insertions. Never assume old consequences as facts.
export function revise(
  base: readonly Evidence[],
  change: { remove?: readonly string[]; add?: readonly Evidence[] },
  program: readonly Rule[],
  limit: number,
  closed: readonly string[] = [],
) {
  const retained = base.filter(
    (e) => !e.rules.length && !e.exclusions.length && !e.sources.some((s) => change.remove?.includes(s)),
  );
  const additions = change.add ?? [];
  if (additions.some((e) => e.rules.length || e.exclusions.length))
    throw new TypeError('Expected observations');
  return infer([...retained, ...additions], program, limit, closed);
}

// Exhaustiveness is a premise of a proof by cases and is preserved in the
// certificate. No local assumption escapes as an observed fact.
export function byCases(
  base: readonly Evidence[],
  branches: readonly (readonly Evidence[])[],
  partition: string,
  program: readonly Rule[],
  goal: { predicate: string; values: Fields },
  limit: number,
  closed: readonly string[] = [],
) {
  checkBudget(limit);
  if (!partition || !branches.length || branches.some((b) => !b.length))
    throw new TypeError('Missing case partition');
  let compared = 0;
  const results: { assumptions: readonly Evidence[]; proofs: Evidence[]; truth: ReturnType<typeof truth> }[] =
    [];
  for (const branch of branches) {
    const result = revise(base, { add: branch }, program, limit - compared, closed);
    compared += result.compared;
    if (result.status === 'incomplete') return { status: 'incomplete', reason: 'budget', compared } as const;
    const proofs = result.value.filter(
      (e) => e.predicate === goal.predicate && canonical(e.values) === canonical(goal.values),
    );
    results.push({ assumptions: branch, proofs, truth: truth(proofs, goal.predicate, goal.values) });
  }
  const common = (negative: boolean) => results.every((b) => b.proofs.some((p) => p.negative === negative));
  return {
    status: 'complete',
    compared,
    partition,
    branches: results,
    positive: common(false),
    negative: common(true),
    all: quantify(
      results.map((r) => r.truth),
      'all',
    ),
  } as const;
}

// Minimal inconsistent sets of receipts for a ground atom. Treat a missing
// fact as an assumption with a separate identity, never as an observation.
export function conflicts(
  input: readonly Evidence[],
  goal: { predicate: string; values: Fields },
  limit: number,
) {
  checkBudget(limit);
  const local = input.filter(
    (e) => e.predicate === goal.predicate && canonical(e.values) === canonical(goal.values),
  );
  const negative = local.filter((e) => e.negative);
  type Support = { sources: string[]; exclusions: string[]; rules: string[] };
  const subset = (a: Support, b: Support) =>
    a.sources.every((x) => b.sources.includes(x)) &&
    a.exclusions.every((x) => b.exclusions.includes(x)) &&
    a.rules.every((x) => b.rules.includes(x));
  const union = (a: readonly string[], b: readonly string[]) =>
    [...new Set([...a, ...b])].sort(compareUnicode);
  let sets: Support[] = [],
    compared = 0;
  for (const p of local)
    if (!p.negative)
      for (const n of negative) {
        if (compared === limit) return { status: 'incomplete', reason: 'budget', compared } as const;
        compared++;
        const both = {
          sources: union(p.sources, n.sources),
          exclusions: union(p.exclusions, n.exclusions),
          rules: union(p.rules, n.rules),
        };
        if (!sets.some((s) => subset(s, both))) sets = [...sets.filter((s) => !subset(both, s)), both];
      }
  return { status: 'complete', sets, compared } as const;
}

// Equality modulo variable names for a fixed sequence of atoms. Argument
// labels, constants, polarity, repeated variables and body order are semantic.
export function variant(atoms: readonly (Atom & { absent?: boolean })[]) {
  const names = new Map<string, number>();
  return canonical(
    atoms.map((a) => [
      a.predicate,
      !!a.negative,
      !!a.absent,
      Object.keys(a.pattern)
        .sort(compareUnicode)
        .map((key) => {
          const t = a.pattern[key]!;
          if (typeof t !== 'object') return [key, t];
          if (!names.has(t.variable)) names.set(t.variable, names.size);
          return [key, { role: names.get(t.variable) }];
        }),
    ]),
  );
}
