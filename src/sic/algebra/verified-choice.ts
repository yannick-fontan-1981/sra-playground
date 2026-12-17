// Pick a proposal rule on a common set of local trials. Use a paired
// comparison so that a method never benefits from an easier prefix.
import { contingentPlan } from './contingent.ts';
import { methodEffects, type PairedCase } from './method-effect.ts';
import { checkBudget } from './relations.ts';

export type Bid = { method: string; forChange: string; forEquality: string };
// One observed bit z(pair) answers both order questions. The score of
// a method is 1 + z(forChange) - z(forEquality). Subtract the two bids
// before taking extrema. Repeated occurrences of a pair must cancel.
export function nextComparison(bids: readonly Bid[], outcomes: ReadonlyMap<string, boolean>, limit: number) {
  checkBudget(limit);
  if (
    !bids.length ||
    bids.some((t) => !t.method || !t.forChange || !t.forEquality) ||
    new Set(bids.map((t) => t.method)).size !== bids.length
  )
    return;
  const defeated = new Set<number>();
  const contests: { i: number; j: number; terms: Map<string, number> }[] = [];
  let work = 0;
  for (const [i, a] of bids.entries())
    for (let j = i + 1; j < bids.length; j++) {
      if (work === limit) return { status: 'incomplete', work } as const;
      work++;
      const b = bids[j]!,
        terms = new Map<string, number>();
      const add = (p: string, w: number) => terms.set(p, (terms.get(p) ?? 0) + w);
      add(a.forChange, 1);
      add(a.forEquality, -1);
      add(b.forChange, -1);
      add(b.forEquality, 1);
      let lower = 0,
        upper = 0;
      for (const [p, w] of terms) {
        const observed = outcomes.get(p);
        if (observed !== undefined) {
          lower += Number(observed) * w;
          upper += Number(observed) * w;
        } else {
          lower += Math.min(0, w);
          upper += Math.max(0, w);
        }
      }
      // Earlier bids retain ties, as in verifiedChoice.
      if (lower >= 0) defeated.add(j);
      else if (upper < 0) defeated.add(i);
      else contests.push({ i, j, terms });
    }
  const live = bids.filter((_, i) => !defeated.has(i));
  if (live.length === 1) return { status: 'settled', method: live[0]!.method, work } as const;
  const gains = new Map<string, number>();
  for (const { i, j, terms } of contests) {
    if (defeated.has(i) || defeated.has(j)) continue;
    for (const [p, w] of terms) if (w && !outcomes.has(p)) gains.set(p, (gains.get(p) ?? 0) + Math.abs(w));
  }
  const first = [...gains].sort((a, b) => b[1] - a[1])[0];
  if (!first) return { status: 'unknown', work } as const;
  return { status: 'test', pair: first[0], weight: first[1], remaining: live.length, work } as const;
}

// Bound the adversarial horizon on small contests. One model per
// assignment to the unknown public replies. If a complete search is
// unavailable, use the margin rule without a worst-case guarantee.
export function planComparison(bids: readonly Bid[], outcomes: ReadonlyMap<string, boolean>, limit: number) {
  const next = nextComparison(bids, outcomes, limit);
  if (next?.status !== 'test') return next;
  const free = [...new Set(bids.flatMap((b) => [b.forChange, b.forEquality]))].filter(
    (k) => !outcomes.has(k),
  );
  if (free.length > 5 || next.work === limit) return next;
  const decisions = new Map<string, string>();
  for (let i = 0; i < 2 ** free.length; i++) {
    const id = i.toString(2).padStart(free.length, '0');
    const read = (p: string) => outcomes.get(p) ?? id[free.indexOf(p)] === '1';
    const score = (b: Bid) => Number(read(b.forChange)) - Number(read(b.forEquality));
    decisions.set(id, bids.reduce((a, b) => (score(b) > score(a) ? b : a)).method);
  }
  const plan = contingentPlan<string>({
    source: 'public-outcomes',
    subject: 'winner',
    start: '-'.repeat(free.length),
    models: [...decisions.keys()],
    key: (s) => s,
    remaining: free.length,
    limit: Math.min(100000, limit - next.work),
    available: (s) => free.filter((t, i) => s[i] === '-'),
    project: (s, model, input) => {
      const i = free.indexOf(input),
        value = model[i]!;
      return { state: s.slice(0, i) + value + s.slice(i + 1), value };
    },
    achieved: (_, ids) => ids.every((id) => decisions.get(id) === decisions.get(ids[0]!)),
  });
  const work = next.work + (plan?.examined ?? 0);
  if (plan?.status !== 'plan') return { ...next, work };
  return {
    status: 'test',
    pair: plan.choice.input,
    worst: plan.choice.worst,
    remaining: next.remaining,
    work,
  } as const;
}

type Observation = {
  source: string;
  question: string;
  receipts: ReadonlyMap<string, boolean>;
  proposals: ReadonlyMap<string, string>;
};
export function verifiedChoice(
  candidates: readonly string[],
  calibration: readonly Observation[],
  limit: number,
) {
  checkBudget(limit);
  const fallback = candidates[0];
  if (!fallback || new Set(candidates).size !== candidates.length || candidates.some((k) => !k)) return;
  const history: PairedCase[] = [];
  for (const item of calibration) {
    if (!item.source || !item.question) return;
    const attempts = [];
    for (const method of candidates) {
      const receipt = item.proposals.get(method);
      if (!receipt || !item.receipts.has(receipt))
        return { status: 'missing', method: fallback, work: 0 } as const;
      attempts.push({ method, expanded: 1, length: item.receipts.get(receipt) ? 1 : null });
    }
    const receipt = JSON.stringify([item.source, item.question]);
    history.push({
      receipt,
      group: item.source,
      prefix: receipt,
      limit: 1,
      role: 'proposal',
      facts: {},
      attempts,
      version: 'local/1',
    });
  }
  const compare = methodEffects(history, 'local/1');
  let method = fallback,
    work = 0;
  for (const alternative of candidates.slice(1)) {
    if (history.length > limit - work) return { status: 'incomplete', method: fallback, work } as const;
    const result = compare({
      role: 'proposal',
      when: {},
      baseline: method,
      alternative,
      budget: limit - work,
      limit: 1,
      minGroups: 1,
    });
    work += history.length;
    if (result.status === 'prefer') method = result.method;
  }
  return {
    status: history.length ? 'examined' : 'unknown',
    method,
    work,
    changed: method !== fallback,
  } as const;
}
