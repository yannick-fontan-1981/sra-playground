import { checkBudget } from './relations.ts';
import { methodMemory, type MethodCase } from './method-memory.ts';
import type { Pattern } from './terms.ts';

// Each comparison is coupled within one episode: same prefix, version,
// goal and search limit. A failed search is censored, not a long solution.
export type PairedCase = MethodCase & { version: string; prefix: string };
type Estimate = { credit: number; cost: number; work: number };
const mean = (xs: Estimate[]): Estimate => {
  const avg = (k: keyof Estimate) => xs.reduce((s, x) => s + x[k], 0) / xs.length;
  return { credit: avg('credit'), cost: avg('cost'), work: avg('work') };
};
export function methodEffects(history: readonly PairedCase[], version: string) {
  if (!version || history.some((h) => !h.prefix || !h.version))
    throw new TypeError('Missing version or prefix');
  const cases = history.filter((h) => h.version === version);
  const find = methodMemory(cases);
  const prefixes = new Map(cases.map((h) => [h.receipt, h.prefix]));
  return (question: {
    role: string;
    when: Pattern;
    baseline: string;
    alternative: string;
    interaction?: readonly [string, string];
    limit: number;
    budget: number;
    minGroups?: number;
  }) => {
    const { role, when, baseline, alternative, interaction, limit, budget, minGroups = 2 } = question;
    checkBudget(budget);
    checkBudget(limit);
    if (
      !Number.isSafeInteger(minGroups) ||
      minGroups < 1 ||
      !limit ||
      new Set([baseline, alternative, ...(interaction ?? [])]).size !== (interaction ? 4 : 2)
    )
      throw new TypeError('Invalid paired comparison');
    if (cases.length > budget) return { status: 'incomplete', reason: 'budget' } as const;
    const groups = new Map<string, Map<string, Estimate>>(),
      receipts: string[] = [];
    for (const c of find(role, when)) {
      if (c.limit !== limit) continue;
      const arm = (id: string) => c.attempts.find((a) => a.method === id);
      const ref = arm(baseline),
        alt = arm(alternative);
      if (!ref || !alt) continue;
      const credit = (a: { length: number | null }) => Number(a.length !== null);
      const delta = { credit: credit(alt) - credit(ref), cost: 0, work: 0 };
      if (interaction) {
        const a = arm(interaction[0]),
          b = arm(interaction[1]);
        if (!a || !b) continue;
        delta.credit = credit(alt) + credit(ref) - credit(a) - credit(b);
      } else if (ref.length !== null && alt.length !== null) {
        delta.cost = ref.length - alt.length;
        delta.work = ref.expanded - alt.expanded;
      }
      const units = groups.get(c.group) ?? new Map<string, Estimate>();
      const prefix = prefixes.get(c.receipt)!;
      const duplicate = units.get(prefix);
      if (duplicate) {
        if (
          duplicate.credit !== delta.credit ||
          duplicate.cost !== delta.cost ||
          duplicate.work !== delta.work
        )
          return { status: 'abstain', reason: 'duplicate' } as const;
        continue;
      }
      units.set(prefix, delta);
      groups.set(c.group, units);
      receipts.push(c.receipt);
    }
    const estimates = [...groups.values()].map((g) => mean([...g.values()]));
    const outcome = { groups: groups.size, pairs: receipts.length, receipts, version, lookups: cases.length };
    if (groups.size < minGroups) return { status: 'abstain', reason: 'support', ...outcome } as const;
    const delta = mean(estimates);
    const sign = (v: Estimate) => Math.sign(v.credit || v.cost || v.work);
    const votes = new Set(estimates.map(sign));
    const report = {
      ...outcome,
      delta,
      spread: Math.max(...estimates.map((t) => t.credit)) - Math.min(...estimates.map((t) => t.credit)),
    };
    if (votes.size !== 1 || votes.has(0))
      return { status: 'abstain', reason: 'disagreement', ...report } as const;
    if (interaction) return { status: 'interaction', ...report } as const;
    return { status: 'prefer', method: sign(delta) > 0 ? alternative : baseline, ...report } as const;
  };
}
