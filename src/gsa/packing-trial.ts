import { minimumAssignment } from '../sic/minimum-assignment.ts';
import { closedBranches } from './closed-branches.ts';
import { Queue } from './portfolio.ts';
import { transportGraph, type PushSpace, type Push } from './push-portfolio.ts';
import type { State } from './push-step.ts';
import { pushFeatures } from './transport-features.ts';
import { featureSteps } from './feature-search.ts';
import type { Trial } from './relay-portfolio.ts';

// Pull a solved configuration apart. A sink consumes an origin once.
// The resulting order is advice: deletion is never a playable action.
export function evacuationPlan(
  b: PushSpace,
  start: State,
  limit: number,
  options: { separation?: number; keepParks?: number; beam?: number; roomSeparation?: boolean } = {},
) {
  const { floor, directions, goals } = b;
  const { reach, edges } = transportGraph(b);
  const steps = (source: number, blocked: Set<number>, walk = false) => {
    const dist = new Map([[source, 0]]);
    for (const [p, n] of dist)
      for (const d of directions) {
        const q = p + d;
        if (!floor.has(q) || blocked.has(q) || dist.has(q)) continue;
        if (!walk && (!floor.has(p - d) || blocked.has(p - d))) continue;
        dist.set(q, n + 1);
      }
    return dist;
  };
  const origins = new Map(start.boxes.map((p) => [p, steps(p, new Set())]));
  const walk = new Map(goals.map((p) => [p, steps(p, new Set(), true)]));
  const rooms = new Map<number, number>();
  const open = new Set([...floor].filter((p) => directions.filter((d) => floor.has(p + d)).length >= 3));
  for (const seed of open) {
    const room = new Set([seed]);
    for (const p of room) {
      rooms.set(p, seed);
      open.delete(p);
      for (const d of directions) if (open.has(p + d)) room.add(p + d);
    }
  }
  function enabled(s: State, bases: number[], area: Map<number, number>) {
    const occupied = new Set(s.boxes);
    const free = bases.filter((p) => !occupied.has(p));
    const dist = new Map(free.map((p) => [p, steps(p, occupied)]));
    // A group is the intersection of a site's ancestors and descendants.
    const sizes = free.map((p) => free.filter((q) => dist.get(p)!.has(q) && dist.get(q)!.has(p)).length);
    const largest = Math.max(0, ...sizes);
    const candidates = free.filter((_, i) => sizes[i] === largest);
    return new Set(candidates.every((p) => area.has(p)) ? candidates : []);
  }
  type Node = { state: State; labels: number[]; bases: number[]; removed: number[]; depth: number };
  const queue = new Queue<Node>(),
    seen = new Set<string>();
  let best: number[] = [],
    expanded = 0;
  function add(node: Node) {
    const { state, bases, labels, depth } = node;
    const key = [
      reach(state).anchor,
      bases.join(','),
      state.boxes.map((p, i) => p + ':' + labels[i]).join(','),
    ].join('/');
    if (seen.has(key) || seen.size >= limit * 16) return;
    seen.add(key);
    const cost = minimumAssignment(
      state.boxes,
      bases.map((p) => origins.get(p)!),
    );
    if (Number.isFinite(cost)) queue.push(node, state.boxes.length * (floor.size + 1) + cost + depth / 64);
  }
  const pending = new Set([...floor].filter((p) => !goals.includes(p)));
  for (const player of pending) {
    const state = { player, boxes: goals };
    for (const p of reach(state).parent.keys()) pending.delete(p);
    add({ state, labels: goals, bases: start.boxes, removed: [], depth: 0 });
  }
  while (expanded < limit) {
    const node = queue.pop();
    if (!node) break;
    expanded++;
    const { state, bases, labels, removed } = node;
    const area = reach(state).parent;
    if (removed.length > best.length) best = removed;
    if (!labels.length || (state.boxes.every((p) => bases.includes(p)) && area.has(start.player))) {
      return { order: labels.concat(removed.slice().reverse()), complete: true, expanded };
    }
    const eligible = enabled(state, bases, area);
    const parks: Node[] = [],
      sinks: Node[] = [],
      sunk = new Set<number>();
    for (const [action, next] of edges(state, true)) {
      const base = action.from;
      const i = state.boxes.indexOf(base + action.delta);
      const source = labels[i]!;
      const depth = node.depth + 1;
      parks.push({ ...node, state: next, depth });
      if (sunk.has(source) || !eligible.has(base)) continue;
      const separate =
        options.roomSeparation &&
        rooms.has(source) &&
        rooms.has(base) &&
        rooms.get(source) !== rooms.get(base);
      if (!separate && (walk.get(source)!.get(base) ?? 0) < (options.separation ?? 6)) continue;
      const rest = bases.filter((q) => q !== base),
        boxes = next.boxes.filter((q) => q !== base);
      if (
        !Number.isFinite(
          minimumAssignment(
            boxes,
            rest.map((p) => origins.get(p)!),
          ),
        )
      )
        continue;
      sunk.add(source);
      sinks.push({
        state: { player: next.player, boxes },
        bases: rest,
        labels: labels.filter((q) => q !== source),
        removed: removed.concat(source),
        depth,
      });
    }
    for (const child of sinks) add(child);
    const keep = sinks.length ? (options.keepParks ?? 0) : (options.beam ?? Infinity);
    for (const child of parks.slice(0, keep)) add(child);
  }
  return {
    order: goals.filter((p) => !best.includes(p)).concat(best.slice().reverse()),
    complete: false,
    expanded,
  };
}

// Removing all other loads relaxes walking and pushing, but the operator
// cannot freely change sides of the retained pair. Scope conclusions to
// this floor, target set and orientation.
export function pairSideProof(b: PushSpace, capacity = 4096) {
  const { reach, edges } = transportGraph(b);
  const checked = new Map<string, number>();
  const key = (s: State) => Math.min(...s.boxes) + ',' + Math.max(...s.boxes) + '/' + reach(s).anchor;
  const cache = closedBranches<State>(
    {
      key,
      terminal: (s) => s.boxes.every((p) => b.goals.includes(p)),
      *next(s) {
        for (const [, next] of edges(s, false)) yield next;
      },
    },
    capacity,
  );
  return (s: State, limit = 200) => {
    for (let i = 1; i < s.boxes.length; i++) {
      for (let j = 0; j < i; j++) {
        const a = s.boxes[i]!,
          c = s.boxes[j]!;
        const pair = { player: s.player, boxes: [a, c] };
        if (cache.known(pair)) return true;
        if (!b.directions.includes(a - c)) continue;
        const k = key(pair);
        if ((checked.get(k) ?? 0) >= limit) continue;
        if (cache.blocked(pair, limit)) return true;
        if (checked.size < capacity) checked.set(k, limit);
      }
    }
    return false;
  };
}

// Compile the packing order into a forward scoring axis. Greedy placements
// do not authorize a move: all transitions come from the concrete graph.
export function packingTrial(b: PushSpace): Trial<State, Push> {
  return function* (start, target, limit, lease) {
    const { floor, directions } = b;
    const { reach, edges } = transportGraph(b);
    const goals = target?.boxes ?? b.goals;
    const solved = target
      ? (s: State) => s.boxes.every((p) => goals.includes(p)) && reach(s).parent.has(target.player)
      : b.solved;
    const space = { ...b, goals, solved };
    const planning = Math.min(Math.floor(limit / 5), Math.floor(lease.bytes / 32768), 4096);
    const plan = evacuationPlan(space, start, planning, { roomSeparation: true, keepParks: 1 });
    function distances(xs: number[], forward: boolean) {
      return xs.map((p) => {
        const map = new Map([[p, 0]]);
        for (const [x, n] of map)
          for (const d of directions)
            if (floor.has(x + d) && floor.has(forward ? x - d : x + 2 * d) && !map.has(x + d))
              map.set(x + d, n + 1);
        return map;
      });
    }
    const to = distances(goals, false),
      from = distances(start.boxes, true);
    const live = [...floor].filter((p) => to.some((m) => m.has(p)) && from.some((m) => m.has(p)));
    const model = pushFeatures(
      space,
      start,
      live,
      to,
      from,
      reach,
      () => [],
      edges,
      () => false,
      { sideMatching: true, corral: 'grow', corridorFlow: true, linkedZones: true },
    );
    const score = model.features;
    const pair = pairSideProof(space, Math.min(4096, Math.floor(lease.bytes / 16384)));
    const moves = model.moves;
    model.moves = function* (s, r) {
      if (r || !pair(s)) yield* moves(s, r);
    };
    model.features = (s, r) => {
      const f = score(s, r);
      if (!f || r) return f;
      const first = plan.order.findIndex((p) => !s.boxes.includes(p));
      const prefix = first < 0 ? goals.length : first;
      return { ...f, prefixes: [prefix, ...f.prefixes], misplaced: goals.length - f.remaining - prefix };
    };
    const search = featureSteps(
      model,
      start,
      {
        policies: ['fa2', 'macro', 'novelty'],
        limit: limit - plan.expanded,
        experiments: { pairNovelty: true, festivalOrder: true, jumpNewCell: true },
      },
      lease,
    );
    let step = search.next();
    while (!step.done) {
      yield { ...step.value, expanded: step.value.expanded + plan.expanded };
      step = search.next();
    }
    return { ...step.value, expanded: step.value.expanded + plan.expanded };
  };
}
