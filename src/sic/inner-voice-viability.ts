// A witness is an executable suffix under a supplied public model, never a
// game credit. The caller owns the projection and the state equivalence.
// A beam limit, missing continuation, or a cut cannot prove impossibility.
export type Projection<S, C> = { after: S; cost: number; command: C };
export type SearchView<S, C> = {
  key: (s: S) => string;
  goal: (s: S) => boolean;
  expand: (s: S) => Iterable<Projection<S, C>>;
  rank: (s: S) => number;
};
type Entry<S, C> = {
  state: S;
  cost: number;
  key: string;
  rank: number;
  edge?: Projection<S, C>;
  prior?: Entry<S, C>;
};
export type Limits = { gestures: number; nodes: number; width: number };
// The synchronous and cooperative callers share the same agenda and tie breaks.
function* search<S, C>(start: S, view: SearchView<S, C>, limits: Limits) {
  if ([limits.gestures, limits.nodes, limits.width].some((n) => !Number.isSafeInteger(n) || n < 0))
    throw Error('Invalid viability bounds');
  const byCost = new Map<number, Entry<S, C>[]>(),
    best = new Map<string, number>();
  let expanded = 0,
    trimmed = 0,
    overBudget = 0,
    generated = 0;
  function enqueue(state: S, cost: number, prior?: Entry<S, C>, edge?: Projection<S, C>) {
    if (cost > limits.gestures) {
      overBudget++;
      return;
    }
    const key = view.key(state);
    if ((best.get(key) ?? Infinity) <= cost) return;
    const rank = view.rank(state);
    if (!Number.isFinite(rank)) {
      trimmed++;
      return;
    }
    best.set(key, cost);
    const group = byCost.get(cost) ?? [];
    group.push({ state, cost, key, rank, edge, prior });
    byCost.set(cost, group);
  }
  enqueue(start, 0);
  const report = (status: 'witness' | 'truncated' | 'unknown', witness?: Entry<S, C>) => {
    const path: Projection<S, C>[] = [];
    for (let n = witness; n?.edge; n = n.prior) path.push(n.edge);
    return { status, expanded, generated, trimmed, overBudget, cost: witness?.cost, path: path.reverse() };
  };
  for (let cost = 0; byCost.size && cost <= limits.gestures; cost++) {
    const group = byCost.get(cost);
    if (!group) continue;
    byCost.delete(cost);
    group.sort((a, b) => a.rank - b.rank);
    let width = 0;
    for (const step of group) {
      if (best.get(step.key) !== cost) continue;
      if (++width > limits.width) {
        trimmed++;
        continue;
      }
      if (expanded >= limits.nodes) return report('truncated');
      if (expanded % 64 === 0) yield;
      expanded++;
      if (view.goal(step.state)) return report('witness', step);
      for (const edge of view.expand(step.state)) {
        if (!Number.isSafeInteger(edge.cost) || edge.cost < 1) throw Error('Unpriced action');
        generated++;
        enqueue(edge.after, cost + edge.cost, step, edge);
      }
    }
  }
  return report(trimmed || overBudget ? 'truncated' : 'unknown');
}

// Keep the same agenda across voluntary pauses. The returned iterator
// belongs to one immutable problem and cannot be reused after a receipt.
export { search as suffixFrontier };

export function viableSuffix<S, C>(start: S, view: SearchView<S, C>, limits: Limits) {
  const agenda = search(start, view, limits);
  let item = agenda.next();
  while (!item.done) item = agenda.next();
  return item.value;
}

export async function cooperativeSuffix<S, C>(
  start: S,
  view: SearchView<S, C>,
  limits: Limits,
  host?: { yieldControl: () => Promise<void>; signal?: AbortSignal },
) {
  if (host?.signal?.aborted) return;
  const agenda = search(start, view, limits);
  let item = agenda.next();
  while (!item.done) {
    if (host) await host.yieldControl();
    if (host?.signal?.aborted) return;
    item = agenda.next();
  }
  return item.value;
}
