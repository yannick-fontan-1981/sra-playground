import { episodes } from './episodes.ts';
import type { Trial } from './contrasts.ts';
import type { Fields, Pattern } from './terms.ts';

export type Attempt = {
  readonly method: string;
  readonly expanded: number;
  readonly length: number | null; // null means no witness within the shared bound
};
export type MethodCase = {
  readonly receipt: string;
  readonly group: string; // correlated replans share a single vote
  readonly role: string;
  readonly facts: Fields;
  readonly limit: number;
  readonly attempts: readonly Attempt[];
};

// The evaluator has already excluded all related sources. Only a blinded
// receipt and a symbolic description are indexed. No position or command
// sequence is available for replay.
export function methodMemory(cases: readonly MethodCase[]) {
  const byId = new Map<string, MethodCase>();
  const trials: Trial[] = [];
  for (const c of cases) {
    if (
      !c.group ||
      !c.receipt ||
      !c.role ||
      byId.has(c.receipt) ||
      !Number.isSafeInteger(c.limit) ||
      c.limit <= 0 ||
      !c.attempts.length
    )
      throw new TypeError('Missing or duplicate case');
    const methods = new Set<string>();
    const attempts = c.attempts.map((a) => {
      if (
        !a.method ||
        methods.has(a.method) ||
        !Number.isSafeInteger(a.expanded) ||
        a.expanded < 1 ||
        a.expanded > c.limit ||
        (a.length !== null && (!Number.isSafeInteger(a.length) || a.length < 0))
      )
        throw new TypeError('Invalid method comparison');
      methods.add(a.method);
      const index = trials.length;
      trials.push({
        scope: 'methods',
        revision: index + 1,
        source: String(index),
        role: c.role,
        command: a.method,
        before: c.facts,
        outcome: a.length !== null,
      });
      return Object.freeze({ method: a.method, expanded: a.expanded, length: a.length });
    });
    byId.set(
      c.receipt,
      Object.freeze({
        role: c.role,
        receipt: c.receipt,
        group: c.group,
        limit: c.limit,
        facts: Object.freeze({ ...c.facts }),
        attempts: Object.freeze(attempts),
      }),
    );
  }
  const recall = episodes(trials);
  const ids = Array.from(byId.values()).flatMap((c) => c.attempts.map(() => c.receipt));
  return (role: string, before: Pattern, method?: string) => {
    const { trials: found } = recall({
      scope: 'methods',
      role,
      before,
      asOf: trials.length,
      ...(method ? { command: method } : {}),
    });
    return [...new Set(found.map((t) => byId.get(ids[Number(t.source)]!)!))];
  };
}
