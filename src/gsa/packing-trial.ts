import { minimumAssignment } from '../sic/minimum-assignment.ts';
import { diagonalChain } from './diagonal-chain.ts';
import { closedBranches } from './closed-branches.ts';
import { Queue } from './portfolio.ts';
import { featureCells } from './feature-cells.ts';
import { assignmentFamily } from './assignment-family.ts';
import { componentCuts } from './component-cuts.ts';
import { transportGraph, type PushSpace, type Push } from './push-portfolio.ts';
import type { State } from './push-step.ts';
import { pushFeatures } from './transport-features.ts';
import { featureSteps } from './feature-search.ts';
import type { Trial } from './relay-portfolio.ts';
import { planStream } from './plan-stream.ts';
import { anytimeTrial } from './anytime-trial.ts';
import { selectCorral } from './transport-zones.ts';
import { packingGuidance } from './packing-guidance.ts';
import { routeDependencies, type Transfer } from './route-dependencies.ts';

// Pull a solved configuration apart. A sink consumes an origin once.
// The resulting order is advice: deletion is never a playable action.
function* evacuationSteps(
  b: PushSpace,
  start: State,
  limit: number,
  options: {
    separation?: number;
    keepParks?: number;
    beam?: number;
    roomSeparation?: boolean;
    weighted?: boolean;
    macro?: boolean;
    connectivity?: boolean;
    explorer?: boolean;
    pullFreeze?: boolean;
    bestPast?: boolean;
    newCell?: boolean;
    multiSink?: boolean;
    noGate?: boolean;
    parkMode?: 0 | 1 | 2 | 3;
    parkAdvisor?: boolean;
    reversePlay?: boolean;
  } = {},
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
  const walk = new Map(start.boxes.map((p) => [p, steps(p, new Set(), true)]));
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
  // A macro moves only one load, allowing the operator to walk between
  // pulls. Preserve distinct player components even at the same endpoint.
  function* pulls(s: State) {
    for (let i = 0; i < s.boxes.length; i++) {
      const frontier = [{ pos: s, via: [] as number[] }],
        visited = new Set<string>();
      for (const { pos, via } of frontier) {
        const { anchor, parent } = reach(pos);
        const id = pos.boxes[i] + '/' + anchor;
        if (visited.has(id)) continue;
        visited.add(id);
        if (pos !== s) {
          yield { base: pos.boxes[i]!, i, next: pos, via };
          if (options.macro === false) continue;
        }
        for (const [a, next] of edges(pos, true, parent)) {
          if (a.from + a.delta !== pos.boxes[i]) continue;
          const path = new Set(via);
          path.add(next.player);
          path.add(pos.player);
          for (let p = a.from; p !== pos.player; p = parent.get(p)!) path.add(p);
          frontier.push({ pos: next, via: [...path] });
        }
      }
    }
  }
  const regionCounts = new WeakMap<State, number>();
  function regions(s: State) {
    const known = regionCounts.get(s);
    if (known !== undefined) return known;
    const unseen = new Set([...floor].filter((p) => !s.boxes.includes(p)));
    let count = 0;
    for (const player of unseen) {
      count++;
      for (const p of reach({ player, boxes: s.boxes }).parent.keys()) unseen.delete(p);
    }
    regionCounts.set(s, count);
    return count;
  }
  function frozen(s: State, bases: number[]) {
    const stuck = new Set(s.boxes);
    const clear = (p: number) => floor.has(p) && !stuck.has(p);
    let before;
    do {
      before = stuck.size;
      for (const p of stuck)
        if (
          directions.some(
            (d) => clear(p + d) && clear(p + 2 * d) && bases.some((q) => origins.get(q)!.has(p + d)),
          )
        )
          stuck.delete(p);
    } while (stuck.size < before);
    return [...stuck].some((p) => !bases.includes(p));
  }
  type Node = {
    prior?: Node;
    event?: Transfer<number>;
    state: State;
    labels: number[];
    bases: number[];
    removed: number[];
    depth: number;
    weight: number;
    cell?: { priority: number; signature: string };
  };
  const queue = new Queue<Node>(),
    cells = featureCells<Node>(options.newCell),
    seen = new Set<string>();
  let best: number[] = [],
    expanded = 0;
  function add(node: Node, estimate?: number) {
    const { state, bases, labels, depth } = node;
    const key = [
      reach(state).anchor,
      bases.join(','),
      state.boxes.map((p, i) => p + ':' + labels[i]).join(','),
    ].join('/');
    if (seen.has(key) || seen.size >= limit * 16) return;
    seen.add(key);
    const cost =
      estimate ??
      minimumAssignment(
        state.boxes,
        bases.map((p) => origins.get(p)!),
      );
    if (!Number.isFinite(cost)) return;
    const priority = (options.parkMode === 3 ? 0 : state.boxes.length * (floor.size + 1)) + cost + depth / 64;
    if (!options.weighted) queue.push(node, priority);
    else {
      const past = options.bestPast ? node.prior?.cell : undefined;
      node.cell =
        past && past.priority <= priority
          ? past
          : {
              priority,
              signature: [
                bases.length,
                regions(state),
                state.boxes.filter((p) => bases.includes(p)).length,
              ].join('/'),
            };
      cells.push(node, priority, node.cell.signature, node.weight);
    }
  }
  const pending = new Set([...floor].filter((p) => !goals.includes(p)));
  for (const player of pending) {
    const state = { player, boxes: goals };
    for (const p of reach(state).parent.keys()) pending.delete(p);
    add({ state, labels: goals, bases: start.boxes, removed: [], depth: 0, weight: 0 });
  }
  while (expanded < limit) {
    if (expanded && expanded % 64 === 0) yield expanded;
    const node = options.weighted ? cells.pop() : queue.pop();
    if (!node) break;
    expanded++;
    const { state, bases, labels, removed } = node;
    if (options.pullFreeze && frozen(state, bases)) continue;
    if (options.reversePlay && node.event && regions(state) > 1) {
      const zone = selectCorral(b, state, floor, reach, edges, 'grow');
      if (zone && (!state.boxes.includes(node.event.from) || !zone.barrier.has(node.event.from))) continue;
    }
    const area = reach(state).parent;
    if (removed.length > best.length) best = removed;
    if (!labels.length || (state.boxes.every((p) => bases.includes(p)) && area.has(start.player))) {
      const events: Transfer<number>[] = [];
      for (let n: Node | undefined = node; n?.event; n = n.prior) events.push(n.event);
      return { order: labels.concat(removed.slice().reverse()), events, complete: true, expanded };
    }
    const eligible = options.noGate ? new Set(bases) : enabled(state, bases, area);
    const parks: Node[] = [],
      sinks: Node[] = [],
      sunk = new Set<number>();
    let advised: Node | undefined;
    let sinkRank = Infinity;
    // All placements of the same lifted load share a single open graph.
    const lifted = new Map<number, Map<number, number>>();
    for (const { base, i, next, via } of pulls(state)) {
      if (options.weighted) {
        let cuts = lifted.get(i);
        if (!cuts) {
          const open = new Set(floor);
          state.boxes.forEach((p, j) => {
            if (i !== j) open.delete(p);
          });
          cuts = componentCuts(open, (p) => directions.map((d) => p + d)).cuts;
          lifted.set(i, cuts);
        }
        regionCounts.set(next, cuts.get(base)!);
      }
      const source = labels[i]!;
      const depth = node.depth + 1;
      const event = { from: base, to: state.boxes[i]!, via };
      parks.push({ ...node, prior: node, event, state: next, depth, weight: node.weight + 1 });
      if ((!options.multiSink && sunk.has(source)) || !eligible.has(base)) continue;
      const current = state.boxes[i]!;
      const separate =
        options.roomSeparation &&
        rooms.has(current) &&
        rooms.has(base) &&
        rooms.get(current) !== rooms.get(base);
      const distance = walk.get(base)!.get(current) ?? 0;
      if (!options.noGate && !separate && distance < (options.separation ?? 6)) continue;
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
      const sink = {
        prior: node,
        event,
        state: { player: next.player, boxes },
        bases: rest,
        labels: labels.filter((q) => q !== source),
        removed: removed.concat(source),
        depth,
        weight: node.weight + 1,
      };
      sinks.push(sink);
      if (options.weighted) {
        const rank = goals.includes(current) ? regions(next) * (floor.size + 1) - distance : -1;
        if (rank < sinkRank) {
          sinkRank = rank;
          advised = sink;
        }
      }
    }
    if (advised) advised.weight = node.weight;
    if (options.parkMode === 1) for (const child of sinks) child.weight = node.weight;
    for (const child of sinks) add(child);
    const keep = sinks.length && !options.parkMode ? (options.keepParks ?? 0) : (options.beam ?? Infinity);
    const retained = parks.slice(0, keep);
    if (options.weighted && retained.length) {
      if (options.parkAdvisor && !sinks.length) {
        let selected: Node | undefined,
          rank = Infinity;
        for (const c of retained) {
          const { from, to } = c.event!;
          if (!goals.includes(to) || goals.includes(from) || regions(c.state) > regions(state)) continue;
          const r = regions(c.state) * (floor.size + 1) - steps(to, new Set(), true).get(from)!;
          if (r < rank) {
            rank = r;
            selected = c;
          }
        }
        if (selected) selected.weight = node.weight;
      }
      if (options.connectivity) {
        const parent = regions(state);
        const link = retained.find((c) => regions(c.state) < parent);
        if (link) link.weight = node.weight;
      }
      if (options.explorer) {
        const opener = retained.find(
          (c) =>
            c.weight > node.weight &&
            [...edges(c.state, true)].some(
              ([a]) => state.boxes.includes(a.from + a.delta) && !area.has(a.from),
            ),
        );
        if (opener) opener.weight = node.weight;
      }
    }
    // Sinks change the set of destinations. Only ordinary parks move
    // exactly one row while keeping the parent's slots.
    const family =
      retained.length > 1 && bases.length > 2
        ? assignmentFamily(state.boxes, (p, j) => origins.get(bases[j]!)!.get(p) ?? Infinity)
        : undefined;
    for (const child of retained) {
      const i = state.boxes.findIndex((p, j) => p !== child.state.boxes[j]);
      add(child, i < 0 ? family?.total : family?.replace(i, child.state.boxes[i]!));
    }
  }
  return {
    order: goals.filter((p) => !best.includes(p)).concat(best.slice().reverse()),
    events: [] as Transfer<number>[],
    complete: false,
    expanded,
  };
}

export function evacuationPlan(...args: Parameters<typeof evacuationSteps>) {
  const it = evacuationSteps(...args);
  let step = it.next();
  while (!step.done) step = it.next();
  return step.value;
}

export function anytimePacking(b: PushSpace): Trial<State, Push> {
  return anytimeTrial<State, Push, PackingOrder>(
    function* (start, target, cap, bytes) {
      const space = target ? { ...b, goals: target.boxes } : b;
      const allowance = Math.min(Math.floor(cap / 2), Math.floor(bytes / 32768), 4096);
      const first = yield* evacuationSteps(space, start, allowance, {
        weighted: true,
        bestPast: true,
        newCell: true,
        connectivity: true,
        explorer: true,
        parkAdvisor: true,
        parkMode: 2,
        roomSeparation: true,
        pullFreeze: true,
        reversePlay: true,
      });
      if (first.complete) return { plan: first, expanded: first.expanded };
      const retry = evacuationSteps(space, start, allowance);
      for (;;) {
        const point = retry.next();
        if (point.done)
          return {
            plan: point.value.complete ? point.value : undefined,
            expanded: first.expanded + point.value.expanded,
          };
        yield first.expanded + point.value;
      }
    },
    (plan) =>
      plan
        ? packingTrial(b, plan)
        : function* (start, target, limit, lease) {
            return yield* packingTrial(b, { order: target?.boxes ?? b.goals, events: [] })(
              start,
              target,
              limit,
              lease,
            );
          },
  );
}

export function packingStream(b: PushSpace): Trial<State, Push> {
  const variants = [
    {
      macro: true,
      roomSeparation: true,
      keepParks: 1,
      weighted: true,
      connectivity: true,
      explorer: true,
      pullFreeze: true,
    },
    { macro: true, separation: 3, weighted: true, keepParks: 0 },
    { macro: false, separation: 1, beam: 8 },
    { weighted: true, multiSink: true, parkMode: 1 as const, parkAdvisor: true, newCell: true },
    { weighted: true, noGate: true, bestPast: true, parkMode: 3 as const, connectivity: true },
  ];
  return planStream<State, Push, PackingOrder>(
    variants.map(
      (options) =>
        function* (start, target, cap, bytes) {
          const space = target ? { ...b, goals: target.boxes } : b;
          const result = yield* evacuationSteps(
            space,
            start,
            Math.min(Math.floor(cap / 5), Math.floor(bytes / 32768), 4096),
            options,
          );
          return { plan: result.complete ? result : undefined, expanded: result.expanded };
        },
    ),
    {
      signature: (p) => JSON.stringify([p.order, p.events.map((e) => [e.from, e.to])]),
      trial: (p) => packingTrial(b, p),
      credit: (w, target) => {
        const cells = w.key.split('/')[0]!.split(',').map(Number);
        return (target?.boxes ?? b.goals).filter((q) => cells.includes(q)).length;
      },
    },
  );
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
type PackingOrder = { order: number[]; events: Transfer<number>[] };
export function packingTrial(b: PushSpace, order?: PackingOrder): Trial<State, Push> {
  return function* (start, target, limit, lease) {
    const { floor, directions } = b;
    const { reach, edges } = transportGraph(b);
    const goals = target?.boxes ?? b.goals;
    const solved = target
      ? (s: State) => s.boxes.every((p) => goals.includes(p)) && reach(s).parent.has(target.player)
      : b.solved;
    const space = { ...b, goals, solved };
    const planning = Math.min(Math.floor(limit / 5), Math.floor(lease.bytes / 32768), 4096);
    const plan = order
      ? { ...order, expanded: 0 }
      : evacuationPlan(space, start, planning, {
          roomSeparation: true,
          keepParks: 1,
          macro: true,
          weighted: true,
          connectivity: true,
          explorer: true,
          pullFreeze: true,
        });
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
    const infer = plan.events.length ? routeDependencies(plan.events) : undefined;
    const guidance = packingGuidance(space, plan.order, lease.bytes / 8);
    const chain = diagonalChain(space);
    const pair = pairSideProof(space, Math.min(4096, Math.floor(lease.bytes / 16384)));
    const moves = model.moves;
    model.moves = function* (s, r) {
      if (!r && (chain(s) || pair(s))) return;
      if (r || !infer) return yield* moves(s, r);
      const { ready, blocked } = infer(new Set(s.boxes));
      const ranked = [...moves(s, r)].map((edge) => {
        const from = edge.actions[0]?.from;
        const place = ready.some((e) => from === e.from && edge.state.boxes.includes(e.to));
        return { edge, rank: place ? 0 : from !== undefined && blocked.has(from) ? 1 : 2 };
      });
      for (const { edge } of ranked.sort((a, b) => a.rank - b.rank)) yield edge;
    };
    model.features = (s, r) => {
      const f = score(s, r);
      if (!f || r) return f;
      const first = plan.order.findIndex((p) => !s.boxes.includes(p));
      const prefix = first < 0 ? goals.length : first;
      const progress = infer?.(new Set(s.boxes));
      return {
        ...f,
        prefixes: progress
          ? [progress.credited, progress.prefix, prefix, ...f.prefixes]
          : [prefix, ...f.prefixes],
        hotspots: guidance?.hotspots(s.boxes) ?? f.hotspots,
        misplaced: guidance?.misplaced(s.boxes, prefix) ?? goals.length - f.remaining - prefix,
      };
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
