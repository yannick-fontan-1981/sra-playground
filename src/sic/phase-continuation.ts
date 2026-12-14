import { expectationFor } from './expected-coherences.ts';

type Link = { next: number; witnesses: number[] };

// Consecutive observations must belong to one uninterrupted track with a
// constant sampling interval. Values are opaque. Forecasts never train the table.
export function phaseContinuation(source: string, history: readonly string[]) {
  if (!source || history.length < 2 || history.some((v) => !v)) return null;
  const symbols = [...new Set(history)];
  const ids = new Map(symbols.map((value, index) => [value, index]));
  const seen = history.map((value) => ids.get(value)!);
  const table = new Map<string, Link>();
  let depth = 1;
  // Increase the context only when the same visible suffix has incompatible
  // successors. Never discard a less frequent successor to resolve a tie.
  for (; depth < seen.length; depth++) {
    table.clear();
    let ambiguous = false;
    for (let i = depth; i < seen.length; i++) {
      const key = seen.slice(i - depth, i).join(',');
      const prior = table.get(key);
      if (!prior) table.set(key, { next: seen[i]!, witnesses: [i] });
      else if (prior.next !== seen[i]) ambiguous = true;
      else prior.witnesses.push(i);
    }
    // No longer suffix can be attested if this one is new.
    if (!table.has(seen.slice(-depth).join(','))) return null;
    if (!ambiguous) break;
  }
  const state = seen.slice(-depth),
    first = table.get(state.join(','));
  if (!first) return null;
  const current = 'phase/' + state.join(',');
  const following = 'phase/' + [...state.slice(1), first.next].join(',');
  const question =
    first.witnesses.length >= 2
      ? expectationFor(
          'C12',
          source,
          ...first.witnesses.slice(0, 2).map((i) => ['succession', current, following, '1', String(i)]),
        )
      : undefined;
  const visited = new Map<string, number>();
  const values: string[] = [];
  // Stop at an unresolved suffix. The repeated part may start after a transient.
  for (;;) {
    const key = state.join(',');
    const start = visited.get(key);
    if (start !== undefined)
      return {
        source,
        depth,
        values,
        start,
        next: symbols[first.next]!,
        witnesses: first.witnesses,
        question,
      };
    const link = table.get(key);
    if (!link) return null;
    visited.set(key, values.length);
    values.push(symbols[state.at(-1)!]!);
    state.shift();
    state.push(link.next);
  }
}
