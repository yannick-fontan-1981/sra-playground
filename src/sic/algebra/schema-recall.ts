import { relationalMemory, type Episode } from './analogy.ts';
import { fact } from './inference.ts';
import type { Fields } from './terms.ts';
import type { MethodCase } from './method-memory.ts';
import { methodMemory } from './method-memory.ts';

// Repeated role bindings across capabilities and obligations are the
// transfer criterion. No matching on the names of objects or operations.
// The common vocabulary of argument positions is supplied by each adapter.
export function schemaRecall(
  cases: readonly MethodCase[],
  role: string,
  describe: (data: Fields) => Readonly<Record<string, Fields>>,
  methods: readonly [string, string],
) {
  if (methods[0] === methods[1]) throw new TypeError('Comparison needs different methods');
  const select = methodMemory(cases);
  const premises = (values: Fields, receipt: string) =>
    Object.entries(describe(values)).map(([relation, fields]) => fact(relation, fields, receipt));
  const episodes: Episode[] = [];
  for (const item of select(role, {})) {
    const [left, right] = methods.map((m) => item.attempts.find((a) => a.method === m));
    if (!left || !right) continue;
    const change =
      Number(right.length !== null) - Number(left.length !== null) ||
      (left.length !== null && right.length !== null
        ? left.length - right.length || left.expanded - right.expanded
        : 0);
    if (!change) continue;
    episodes.push({
      group: item.group,
      receipt: item.receipt,
      basis: 'observed',
      premises: premises(item.facts, item.receipt),
      result: fact('advantage', {}, item.receipt, change < 0),
    });
  }
  const recall = relationalMemory(episodes);
  return (situation: Fields, source: string, limit: number) => {
    const r = recall(premises(situation, source), 'advantage', limit);
    if (r.status === 'incomplete') return r;
    const p = r.predictions[0];
    if (!p || p.status === 'conflict') return { status: 'abstain', compared: r.compared } as const;
    return {
      status: 'probe',
      method: p.supporting.length ? methods[1] : methods[0],
      compared: r.compared,
      groups: p.supporting.length + p.opposing.length,
      proofs: p.matches,
    } as const;
  };
}
