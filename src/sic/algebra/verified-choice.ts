// Pick a proposal rule on a common set of local trials. Use a paired
// comparison so that a method never benefits from an easier prefix.
import { methodEffects, type PairedCase } from './method-effect.ts';
import { checkBudget } from './relations.ts';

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
