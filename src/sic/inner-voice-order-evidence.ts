import { compareExperiments, reviseModels } from './inner-voice-experiment-choice.ts';
type Order = 'small' | 'large';
type Witness = { order: Order; refs: readonly [string, string]; level: number };
export type PairEvidence = {
  scope: string;
  level: number;
  counts: readonly [readonly number[], readonly number[]];
  refs: readonly [string, string];
};
const orders: Order[] = ['small', 'large'];

// A failed composition is local. Only a componentwise preference can
// support a later choice. A reversal withdraws the old preference.
export function preferredOrder() {
  const retained = new Map<string, Witness>();
  const last = new Map<string, number>();
  function choose(scope: string, level: number) {
    if (!scope || !Number.isSafeInteger(level) || level < 1 || level <= (last.get(scope) ?? 0))
      throw Error('Invalid order scope');
    const witness = retained.get(scope);
    const domain = witness ? [witness.order] : [...orders];
    const routes = orders.map((id) => ({
      id,
      cost: 2,
      tests: [{ at: 2, yes: domain.filter((x) => x === id), no: domain.filter((x) => x !== id) }],
    }));
    const chosen = compareExperiments(domain, routes).selected!;
    return { choice: chosen as Order, witness };
  }
  function observe({ scope, level, counts: [a, b], refs }: PairEvidence) {
    const { witness } = choose(scope, level);
    if (
      !a.length ||
      a.length !== b.length ||
      [...a, ...b].some((v) => !Number.isSafeInteger(v) || v < 0) ||
      !refs[0] ||
      !refs[1] ||
      refs[0] === refs[1]
    )
      throw Error('Invalid paired witnesses');
    last.set(scope, level);
    const better = a.some((v, i) => v > b[i]!);
    const worse = a.some((v, i) => v < b[i]!);
    if (better === worse) return { kind: better ? 'tradeoff' : 'tie' };
    const result = reviseModels(orders, { at: 2, yes: ['small'], no: ['large'] }, refs[0], refs[1], better);
    const order = orders.find((id) => result.remaining.includes(id))!;
    if (witness && witness.order !== order) {
      retained.delete(scope);
      return { kind: 'withdraw', order, previous: witness, refs };
    }
    retained.set(scope, { order, refs: [...refs], level });
    return { kind: 'retain', order, refs };
  }
  return { choose, observe };
}
