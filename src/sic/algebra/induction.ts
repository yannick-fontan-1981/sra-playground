import { infer, truth, type Evidence, type Rule } from './inference.ts';
import { modelsOf } from './finite.ts';
import { checkBudget } from './relations.ts';
import type { Fields } from './terms.ts';
import { inventRelation } from './relational-concept.ts';
import { predict } from './conditions.ts';

// Names of channels are stable. Values and their alphabets need not be.
// Enumerate candidate equality relations without specifying which two
// roles interact. Keep ties unresolved until another example separates them.
export function learnComparisons(rows: readonly { source: string; values: Fields; outcome: boolean }[]) {
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r.values)))].sort();
  if (keys.length < 2 || keys.length > 5) return;
  const pairs = keys.flatMap((a, i) => keys.slice(i + 1).map((b) => [a, b] as const));
  const derive = (v: Fields) =>
    Object.fromEntries(
      pairs.flatMap(([a, b], i) =>
        Object.hasOwn(v, a) && Object.hasOwn(v, b) ? [['pair' + i, v[a] === v[b]]] : [],
      ),
    );
  const models = inventRelation(
    rows.map((r) => ({ source: r.source, facts: derive(r.values), outcome: r.outcome })),
  );
  if (!models) return;
  return { pairs, models, read: (v: Fields) => predict(models, derive(v)) };
}

type Network = { facts: readonly Evidence[]; labels: readonly { pair: Fields; positive: boolean }[] };
const edge = (predicate: string, from: string, to: string) => ({
  predicate,
  pattern: { from: { variable: from }, to: { variable: to } },
});

// Learn a binary seed and an optional recursive extension. Only this
// finite training relation is closed, never an arbitrary game observation.
export function learnReachability(examples: readonly Network[], name: string, limit: number) {
  checkBudget(limit);
  if (!name || !examples.length) return;
  const labels = examples.flatMap((t) => t.labels);
  if (!labels.some((t) => t.positive) || !labels.some((t) => !t.positive)) return;
  const predicates = new Set<string>();
  for (const { facts } of examples)
    for (const f of facts) {
      if (f.predicate === name || f.rules.length || f.exclusions.length || f.negative) return;
      if (
        Object.hasOwn(f.values, 'from') &&
        Object.hasOwn(f.values, 'to') &&
        Object.keys(f.values).length === 2
      )
        predicates.add(f.predicate);
    }
  const programs: Rule[][] = [];
  let compared = 0;
  for (const extension of [null, ...predicates]) {
    if (extension && programs[0]?.length === 1) break;
    for (const seed of predicates) {
      if (compared === limit) return { status: 'incomplete', compared } as const;
      compared++;
      const program: Rule[] = [{ id: 'seed', when: [edge(seed, 'x', 'y')], then: edge(name, 'x', 'y') }];
      if (extension)
        program.push({
          id: 'extend',
          when: [edge(name, 'x', 'm'), edge(extension, 'm', 'y')],
          then: edge(name, 'x', 'y'),
        });
      let valid = true;
      for (const e of examples) {
        const closure = infer(e.facts, program, limit - compared);
        compared += closure.compared;
        if (closure.status === 'incomplete') return { status: 'incomplete', compared } as const;
        if (e.labels.some((l) => (truth(closure.value, name, l.pair) === 'supported') !== l.positive)) {
          valid = false;
          break;
        }
      }
      if (valid) programs.push(program);
    }
  }
  return { status: 'complete', programs, compared } as const;
}

// Fit positive conjunctions. A credit must be read independently of the
// proxy features. Incomplete observations neither prove nor disprove a goal.
type Verdict = { source: string; features: Readonly<Record<string, boolean | null>>; credit: boolean | null };
export function inferObjectives(records: readonly Verdict[], limit: number) {
  const unique = new Map<string, Verdict>();
  for (const row of records) {
    if (!row.source || unique.has(row.source)) return;
    unique.set(row.source, row);
  }
  const rows = records.filter((r) => r.credit !== null);
  if (!rows.some((r) => r.credit) || !rows.some((r) => !r.credit)) return;
  const keys = [...new Set(rows.flatMap((t) => Object.keys(t.features)))].filter((k) =>
    rows.every((r) => typeof r.features[k] === 'boolean'),
  );
  if (!keys.length || keys.length > 16) return;
  const constraints = rows.map((row) => ({
    id: row.source,
    scope: keys,
    accepts: (f: Fields) => keys.every((k) => !f[k] || row.features[k]) === row.credit,
  }));
  const answer = modelsOf(Object.fromEntries(keys.map((k) => [k, [true, false]])), constraints, limit);
  if (answer.status !== 'complete') return answer;
  const options = answer.models.map((f) => keys.filter((k) => f[k]));
  // Shrinking a conjunction never loses a positive sample. If a proper
  // subset works then so does at least one immediate deletion.
  const seen = new Set(options.map((o) => JSON.stringify(o)));
  const goals = options.filter((s) => s.every((k) => !seen.has(JSON.stringify(s.filter((t) => k !== t)))));
  const deficits = (features: Verdict['features']) =>
    goals.map((goal) => ({
      missing: goal.filter((k) => features[k] === false),
      unread: goal.filter((k) => typeof features[k] !== 'boolean'),
    }));
  return { status: 'complete', goals, deficits, work: answer.work } as const;
}
