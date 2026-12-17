import { fact, infer } from './inference.ts';
import type { Scalar } from './terms.ts';

export type Dependency = { before: Scalar; after: Scalar; source: string };
const from = { variable: 'from' },
  via = { variable: 'via' },
  to = { variable: 'to' };
const body = { predicate: 'precedes', pattern: { from, to: via } };
const transitive = {
  id: 'transitivity',
  when: [body, { predicate: 'precedes', pattern: { from: via, to } }],
  then: { predicate: 'precedes', pattern: { from, to } },
};

// Preserve the partial order. The caller may schedule independent nodes
// in a wave simultaneously or choose its own tie-breaker.
export function precedence<T extends Scalar>(
  items: readonly T[],
  edges: readonly Dependency[],
  limit: number,
) {
  const pending = new Set<Scalar>(items);
  if (pending.size !== items.length || edges.some((t) => !pending.has(t.before) || !pending.has(t.after)))
    throw new TypeError('Invalid dependency endpoint');
  const closure = infer(
    edges.map((t) => fact('precedes', { from: t.before, to: t.after }, t.source)),
    [transitive],
    limit,
  );
  if (closure.status === 'incomplete') return closure;
  const cycle = closure.value.find((t) => t.values.from === t.values.to);
  if (cycle) return { status: 'cycle', sources: cycle.sources, compared: closure.compared } as const;
  const waves: T[][] = [];
  while (pending.size) {
    const ready = items.filter(
      (i) => pending.has(i) && !closure.value.some((t) => t.values.to === i && pending.has(t.values.from!)),
    );
    if (!ready.length) throw Error('Unresolved dependency');
    for (const i of ready) pending.delete(i);
    waves.push(ready);
  }
  return { status: 'complete', waves, proofs: closure.value, compared: closure.compared } as const;
}
