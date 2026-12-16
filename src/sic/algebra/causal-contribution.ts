import { expectationFor, type VisibleRelation } from '../expected-coherences.ts';
import { coherenceOperations } from './coherence-operations.ts';
import type { Coherence } from '../coherence-library.ts';
import { join, row, type Row } from './relations.ts';

// A reader must bind a concrete probe to its measurable success conditions.
// Generating a coherence alone is never authority to execute a command.
export type Objective = {
  source: string;
  rule: Coherence;
  probe: readonly string[];
  forecasts: readonly (readonly string[])[];
  criteria: readonly string[];
};
export function agenda(
  source: string,
  facts: readonly VisibleRelation[],
  rule: Coherence,
  bind: (
    probe: readonly string[],
    forecasts: readonly (readonly string[])[],
  ) => readonly string[] | undefined,
  limit = 64,
) {
  const objectives: Objective[] = [];
  const seen = new Set<string>();
  for (const q of coherenceOperations(source, facts, rule) ?? []) {
    const key = JSON.stringify([q.probe, q.forecasts]);
    if (seen.has(key)) continue;
    if (seen.size >= limit) return [];
    seen.add(key);
    const criteria = bind(q.probe, q.forecasts);
    if (criteria?.length && criteria.every(Boolean) && new Set(criteria).size === criteria.length)
      objectives.push({ source, rule, probe: q.probe, forecasts: q.forecasts, criteria });
  }
  return objectives;
}

// Ground only a complete family of C14 pairs for this one goal. A
// partial match must never authorize an unrelated additional criterion.
export function jointObjective(source: string, criteria: string[]) {
  if (criteria.length < 2 || criteria.length > 8 || new Set(criteria).size !== criteria.length) return;
  const pairs = agenda(
    source,
    criteria.map((c) => ({ source, terms: ['critère', 'occupation', c] })),
    'C14',
    (probe) => probe.slice(1),
  );
  if (pairs.length !== criteria.length * (criteria.length - 1)) return;
  return { ...pairs[0]!, criteria };
}

// The observer, not the planner, determines which criteria are readable.
// Omitted or null readings cannot be used as negative evidence.
export type Outcome = { source: string; cost: number; values: Readonly<Record<string, boolean | null>> };
export type Intervention = {
  input: string;
  applied: Outcome;
  withheld: Outcome;
};
export function contributions(
  goal: Objective,
  before: Outcome,
  trials: readonly Intervention[],
  budget: number,
) {
  const { source, criteria } = goal;
  if (
    !source ||
    before.source !== source ||
    !Number.isSafeInteger(budget) ||
    budget < 1 ||
    !criteria.length ||
    new Set(criteria).size !== criteria.length ||
    trials.length * criteria.length > 4096
  )
    return;
  const withAction: Row[] = [],
    withoutAction: Row[] = [];
  const remaining = criteria.find((c) => before.values[c] === false);
  const preserve = criteria.filter(
    (c) =>
      remaining &&
      before.values[c] === true &&
      expectationFor('C27', source, ['satisfaite', 'goal', c], ['insatisfaite', 'goal', remaining]),
  );
  const ids = new Set<string>();
  for (const t of trials) {
    if (!t.input || ids.has(t.input)) return;
    ids.add(t.input);
    for (const result of [t.applied, t.withheld]) {
      if (
        result.source !== source ||
        !Number.isSafeInteger(result.cost) ||
        result.cost < 0 ||
        result.cost > budget
      )
        return;
    }
    for (const criterion of criteria) {
      const present = t.applied.values[criterion],
        absent = t.withheld.values[criterion];
      if (typeof present !== 'boolean' || typeof absent !== 'boolean') continue;
      withAction.push(row({ input: t.input, criterion, present }, source));
      withoutAction.push(row({ input: t.input, criterion, absent }, source));
    }
  }
  // Align both interventions on the same decision and goal atom. Neither
  // number of derivations nor number of equivalent probes is a vote.
  const pairs = join(withAction, withoutAction, ['input', 'criterion'], 4096);
  if (pairs.status !== 'complete') return;
  return trials.map((t) => {
    const aligned = pairs.rows.filter((r) => r.values.input === t.input);
    if (aligned.length !== criteria.length) return { input: t.input, score: null } as const;
    const gained: string[] = [],
      lost: string[] = [],
      satisfied: string[] = [];
    const links = new Set<Coherence>([goal.rule]);
    if (preserve.length) links.add('C27');
    for (const { values: v } of aligned) {
      const c = String(v.criterion);
      if (v.present) satisfied.push(c);
      if (v.present === v.absent) continue;
      // The producer is the entire projected continuation. Necessity is
      // relative to the frozen suffix, not to every possible solution.
      const producer = JSON.stringify([t.input, v.present ? 'apply' : 'omit']);
      const facts = [
        ['produit', producer, c],
        ['requiert', 'goal', c],
      ];
      if (!expectationFor('C21', source, ...facts)) return { input: t.input, score: null } as const;
      links.add('C21');
      if (before.values[c] === false && expectationFor('C28', source, ...facts, ['manque', c]))
        links.add('C28');
      (v.present ? gained : lost).push(c);
    }
    const saved = t.withheld.cost - t.applied.cost;
    // One additional satisfied criterion outweighs any saving within budget.
    const score = (gained.length - lost.length) * (budget + 1) + saved;
    const broken = preserve.filter((c) => !satisfied.includes(c));
    return { input: t.input, score, gained, lost, satisfied, broken, saved, links: [...links] };
  });
}

// Keep the incumbent on a tie. The domain may impose stricter guards.
export type Scores = NonNullable<ReturnType<typeof contributions>>;
export function prefer(choices: Scores, admissible: (input: string) => boolean, incumbent?: string) {
  let best: Scores[number] | undefined;
  for (const c of choices) {
    if (c.score === null || c.broken.length || !admissible(c.input)) continue;
    if (!best || c.score > best.score! || (c.score === best.score && c.input === incumbent)) best = c;
  }
  return best;
}
