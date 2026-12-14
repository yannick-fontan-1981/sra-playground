// Unit-cost public commands. Separate a successful completion, a viable
// transition and a rejected effect. No label, action syntax or domain test
// is needed to arbitrate. Ties retain the producer's stable order.
export type ContinuationModel<S, T> = {
  key: (state: S) => string;
  choices: (state: S, initial: boolean) => Iterable<T>;
  project: (state: S, choice: T) => S;
  assess: (state: S, choice: T, previous: S) => 'goal' | 'continue' | 'reject';
};
type Budget = { depth?: number; expanded?: number; states?: number };
type Answer<T> = { status: 'reached'; path: T[] } | { status: 'limit' | 'exhausted'; path: null };
export function shortestContinuation<S, T>(
  start: S,
  model: ContinuationModel<S, T>,
  budget: Budget = {},
): Answer<T> {
  const queue: { state: S; from: number; via: T | null; depth: number }[] = [
    { state: start, from: -1, via: null, depth: 0 },
  ];
  const seen = new Set([model.key(start)]);
  const limit = { status: 'limit', path: null } as const;
  for (let i = 0; i < queue.length; i++) {
    const { state, depth } = queue[i]!;
    if (i >= (budget.expanded ?? Infinity) || depth >= (budget.depth ?? Infinity)) return limit;
    for (const choice of model.choices(state, i === 0)) {
      const next = model.project(state, choice);
      const verdict = model.assess(next, choice, state);
      if (verdict === 'reject') continue;
      if (verdict === 'goal') {
        const path = [choice];
        for (let j = i; j > 0; j = queue[j]!.from) path.push(queue[j]!.via!);
        return { status: 'reached', path: path.reverse() };
      }
      const key = model.key(next);
      if (seen.has(key)) continue;
      if (seen.size >= (budget.states ?? Infinity)) return limit;
      seen.add(key);
      queue.push({ state: next, from: i, via: choice, depth: depth + 1 });
    }
  }
  return { status: 'exhausted', path: null };
}
// Constrain only the first command. Returning to the initial scene after
// that command can be part of a recovery and must remain possible.
export function priceContinuations<S, T>(start: S, model: ContinuationModel<S, T>, budget: Budget = {}) {
  return Array.from(model.choices(start, true), (first) => {
    if ((budget.depth ?? Infinity) < 1) return { first, status: 'limit' as const, path: null };
    const next = model.project(start, first);
    const verdict = model.assess(next, first, start);
    if (verdict === 'reject') return { first, status: 'rejected' as const, path: null };
    if (verdict === 'goal') return { first, status: 'reached' as const, path: [first] };
    const answer = shortestContinuation(
      next,
      { ...model, choices: (s) => model.choices(s, false) },
      { ...budget, depth: (budget.depth ?? Infinity) - 1 },
    );
    return { first, status: answer.status, path: answer.path ? [first, ...answer.path] : null };
  });
}
