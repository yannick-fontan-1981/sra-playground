import type { Lease, Search, Witness } from './search-coordinator.ts';

export type TrialResult<A> = { expanded: number } & (
  { status: 'solved'; actions: A[] } | { status: 'budget' | 'exhausted' }
);
export type Trial<S, A> = (
  from: S,
  to: S | undefined,
  limit: number,
  lease: Lease<A>,
) => Search<A, TrialResult<A>>;
export interface RelayModel<S, A> {
  key(s: S): string;
  solved(s: S): boolean;
  apply(s: S, action: A): S | undefined;
  // A backward publication needs an actual state, not just an estimate.
  restore(key: string): S | undefined;
  canReach?(target: S): boolean;
  // Diversity is only a scheduling hint. Never merge distinct states by it.
  group?(state: S): string;
}

// Two engines alternating in doubling slices (macro permutations, or
// different inverse scores). Preserve both frontiers, share only witnesses.
// A child may borrow the other child's unused reservation at a checkpoint.
export function* relayPortfolio<S, A>(
  model: RelayModel<S, A>,
  start: S,
  engines: readonly Trial<S, A>[],
  options: {
    limit: number;
    bytes: number;
    slice?: number;
    relayShare?: number;
    maxPosts?: number;
    freshFirst?: boolean;
    weights?: readonly number[];
  },
): Search<A, TrialResult<A>> {
  const { limit, bytes, slice = 1024, relayShare = 0.2, maxPosts = 32 } = options;
  if (
    !engines.length ||
    ![limit, bytes, slice, maxPosts].every((n) => Number.isSafeInteger(n) && n > 0) ||
    !(relayShare >= 0 && relayShare < 1)
  )
    throw RangeError('Invalid relay limits');
  const key = model.key(start);
  function replay(from: S, actions: readonly A[]) {
    let state = from;
    for (const a of actions) {
      if (model.solved(state)) return;
      const next = model.apply(state, a);
      if (next === undefined) return;
      state = next;
    }
    return state;
  }
  type Post = { w: Witness<A>; state: S; attempts: number; order: number; group: string };
  const posts = new Map<string, Post>();
  const tried = new Set<string>();
  let order = 0;
  function publish(w: Witness<A>) {
    if (!w.actions.length || w.key === key || w.actions.length > 512) return false;
    const id = Number(w.reverse) + '/' + w.key;
    const known = posts.get(id);
    if (known && known.w.actions.length <= w.actions.length) return false;
    const state = w.reverse ? model.restore(w.key) : replay(start, w.actions);
    if (state === undefined || model.key(state) !== w.key) return false;
    if (w.reverse) {
      if (model.canReach && !model.canReach(state)) return false;
      const end = replay(state, w.actions);
      if (end === undefined || !model.solved(end)) return false;
    }
    const group = Number(w.reverse) + '/' + (model.group?.(state) ?? w.key);
    posts.delete(id);
    if (posts.size >= maxPosts) {
      const groups = new Set<string>();
      let victim = posts.keys().next().value!;
      for (const [key, p] of posts) {
        if (groups.has(p.group) || p.group === group) {
          victim = key;
          break;
        }
        groups.add(p.group);
      }
      posts.delete(victim);
    }
    posts.set(id, { w, state, attempts: known?.attempts ?? 0, order: order++, group });
    return true;
  }
  const main = limit - Math.floor(limit * relayShare);
  const weights = options.weights ?? engines.map(() => 1);
  const total = weights.reduce((sum, n) => sum + n, 0);
  if (
    weights.length !== engines.length ||
    !weights.every((n) => Number.isSafeInteger(n) && n > 0) ||
    !Number.isSafeInteger(total * main)
  )
    throw RangeError('Invalid trial weights');
  let assigned = 0;
  const lanes = engines.map((run, i) => {
    const lease: Lease<A> = { bytes: Math.floor(bytes / engines.length), mail: [] };
    const weight = weights[i]!;
    const cap = Math.ceil((main * (assigned + weight)) / total) - Math.ceil((main * assigned) / total);
    assigned += weight;
    return { lease, it: run(start, undefined, cap, lease), expanded: 0, stored: 0, done: !cap, weight };
  });
  let expanded = 0;
  for (let quantum = slice; lanes.some((l) => !l.done); quantum = Math.min(quantum * 2, slice * 16)) {
    for (const lane of lanes) {
      if (lane.done) continue;
      const end = lane.expanded + quantum * lane.weight;
      do {
        // Other children may have borrowed spare bytes since our last turn.
        const available = bytes - lanes.reduce((sum, l) => sum + (l === lane ? 0 : l.stored), 0);
        lane.lease.bytes = Math.min(lane.lease.bytes, available);
        const step = lane.it.next();
        expanded += step.value.expanded - lane.expanded;
        lane.expanded = step.value.expanded;
        if (step.done) {
          lane.done = true;
          lane.stored = 0;
          if (step.value.status === 'solved') {
            const state = replay(start, step.value.actions);
            if (state !== undefined && model.solved(state))
              return { status: 'solved', actions: step.value.actions, expanded };
          }
          break;
        }
        const point = step.value;
        lane.stored = point.stored;
        const others = lanes.reduce((sum, l) => sum + (l === lane ? 0 : l.stored), 0);
        lane.lease.bytes = Math.min(bytes - others, point.request);
        const sent = point.witnesses.filter(publish);
        for (const peer of lanes)
          if (peer !== lane && !peer.done) {
            peer.lease.mail.push(...sent);
            if (peer.lease.mail.length > maxPosts)
              peer.lease.mail.splice(0, peer.lease.mail.length - maxPosts);
          }
        yield { expanded, stored: others + lane.stored, request: bytes, witnesses: sent };
      } while (lane.expanded < end);
    }
  }
  // Each remaining trial solves just the missing half of an actual path.
  // Start with the newest, least-tried post and double its next allowance.
  let turn = 0;
  while (posts.size && expanded < limit && relayShare > 0) {
    const [id, post] = [...posts].sort(
      ([, a], [, b]) =>
        a.attempts - b.attempts ||
        (options.freshFirst ? Number(a.w.reverse) - Number(b.w.reverse) : 0) ||
        Number(tried.has(a.group)) - Number(tried.has(b.group)) ||
        (options.freshFirst && a.w.reverse ? b.w.actions.length - a.w.actions.length : 0) ||
        b.order - a.order,
    )[0]!;
    tried.add(post.group);
    const { w, state } = post;
    const cap = Math.min(limit - expanded, slice * 2 ** Math.min(post.attempts++, 16));
    const child = engines[turn++ % engines.length]!(
      w.reverse ? start : state,
      w.reverse ? state : undefined,
      cap,
      { bytes, mail: [] },
    );
    let step = child.next();
    while (!step.done) {
      yield { ...step.value, expanded: expanded + step.value.expanded, witnesses: [] };
      step = child.next();
    }
    const result = step.value;
    expanded += result.expanded;
    if (result.status === 'solved') {
      const actions = w.reverse ? result.actions.concat(w.actions) : w.actions.concat(result.actions);
      const final = replay(start, actions);
      if (final !== undefined && model.solved(final)) return { status: 'solved', actions, expanded };
    }
    if (!result.expanded || result.status !== 'budget' || (options.freshFirst && w.reverse)) posts.delete(id);
  }
  // A failed trial says nothing about other routes from the original root.
  return { status: 'budget', expanded };
}
