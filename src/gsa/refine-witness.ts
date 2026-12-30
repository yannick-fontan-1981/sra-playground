import { Queue } from './portfolio.ts';
import type { Lease, Search } from './search-coordinator.ts';

// The incumbent is an executable sequence. Search only configurations
// sharing a projection with it. Failure to improve is never a deadlock.
export interface Neighborhood<S, A> {
  key(s: S): string;
  projections(s: S): Iterable<string>;
  solved(s: S): boolean;
  advance(s: S, a: A): S;
  // A cheaper arrival may subsume other states, including their setup costs.
  dominated?(s: S, cost: number): boolean;
  successors(s: S): Iterable<{ state: S; action: A; cost: number }>;
}

export function* refineWitness<S, A>(
  model: Neighborhood<S, A>,
  start: S,
  incumbent: readonly A[],
  cost: number,
  limit: number,
  lease?: Lease<A>,
  offset = 0,
): Search<A, { expanded: number; actions?: A[] }> {
  type Entry = { state: S; cost: number; via?: { action: A; parent: Entry } };
  const allowed = new Set<string>(),
    best = new Map<string, number>(),
    queue = new Queue<Entry>();
  let expanded = 0,
    stored = 0,
    nextReport = 256;
  function* reserve(bytes: number): Search<A, boolean> {
    if (lease && (stored + bytes > lease.bytes || expanded >= nextReport)) {
      nextReport = expanded + 256;
      yield {
        expanded: offset + expanded,
        stored,
        request: stored + Math.max(bytes, 512 * 1024),
        witnesses: [],
      };
      if (stored + bytes > lease.bytes) return false;
    }
    stored += bytes;
    return true;
  }
  if (limit <= 0) return { expanded };
  let s = start;
  for (let i = 0; i <= incumbent.length; i++) {
    for (const p of model.projections(s)) {
      if (allowed.has(p)) continue;
      if (!(yield* reserve(64 + 2 * p.length))) return { expanded };
      allowed.add(p);
    }
    if (i < incumbent.length) s = model.advance(s, incumbent[i]!);
  }
  if (!model.solved(s)) throw Error('Expected a complete witness');
  queue.push({ state: start, cost: 0 }, 0);
  best.set(model.key(start), 0);
  for (;;) {
    const node = queue.pop();
    if (!node) return { expanded };
    if (best.get(model.key(node.state)) !== node.cost) continue;
    if (model.solved(node.state)) {
      const actions: A[] = [];
      for (let p = node; p.via; p = p.via.parent) actions.push(p.via.action);
      return { expanded, actions: actions.reverse() };
    }
    if (expanded >= limit) return { expanded };
    if (model.dominated?.(node.state, node.cost)) continue;
    expanded++;
    for (const edge of model.successors(node.state)) {
      if (!Number.isFinite(edge.cost) || edge.cost < 0) throw RangeError('Invalid transition cost');
      const price = node.cost + edge.cost;
      if (price >= cost) continue;
      const key = model.key(edge.state);
      if ((best.get(key) ?? Infinity) <= price) continue;
      let related = false;
      for (const p of model.projections(edge.state))
        if (allowed.has(p)) {
          related = true;
          break;
        }
      if (!related) continue;
      // Charge even replaced entries, since an older path can still be queued.
      if (!(yield* reserve(640 + 2 * key.length))) return { expanded };
      best.set(key, price);
      queue.push({ state: edge.state, cost: price, via: { parent: node, action: edge.action } }, price);
    }
  }
}
