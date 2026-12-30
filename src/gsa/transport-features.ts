import { selectCorral, sideTable, zoneProofs, type CorralMode } from './transport-zones.ts';
import { sinkOrder } from './sink-order.ts';
import { displacement, passages } from './transport-landmarks.ts';
import { probeProjection } from './projection.ts';
import type { ProofTable } from './deadlock-proofs.ts';
import { minimumAssignment } from '../sic/minimum-assignment.ts';
import type { Push, PushSpace } from './push-portfolio.ts';
import type { State } from './push-step.ts';
import type { Experiments, FeatureModel, Features, Transition } from './feature-search.ts';

export type TransportExperiments = Experiments & {
  vicinity?: boolean;
  displacement?: boolean;
  corridorFlow?: boolean;
  inefficient?: boolean;
  rootPullLimit?: number;
  corral?: CorralMode;
  projectionLimit?: number;
  pullZone?: boolean;
  diagonal?: boolean;
  sideMatching?: boolean;
  lazyCluster?: boolean;
  linkedZones?: boolean;
  adaptiveProbes?: boolean;
  pullBarrier?: boolean;
  clusterCorners?: boolean;
  clusterPenalty?: number;
};
type Maps = ReadonlyMap<number, number>[];
type Access = (s: State) => { parent: Map<number, number>; anchor: number };

// Generate complementary goal orders. Peeling removes one occupied site
// with a legal retreat. The last site evacuated becomes the first to pack.
// If no retreat exists we retain a soft preference, never a deadlock proof.
export function packingOrders(space: PushSpace, targets: number[], sources: number[], maps: Maps) {
  const { floor, directions } = space;
  const free = (q: number, rest: Set<number>) => floor.has(q) && !rest.has(q);
  function peel(room: boolean) {
    const left = new Set(targets),
      order: number[] = [];
    while (left.size) {
      let best = -Infinity,
        choice = 0;
      for (const p of left) {
        const exits = directions.filter((d) => free(p + d, left) && free(p + 2 * d, left)).length;
        const neighbors = directions.filter((d) => left.has(p + d)).length;
        const depth = Math.min(...sources.map((x) => maps[targets.indexOf(p)]!.get(x) ?? Infinity));
        const value =
          1000 * Number(!!exits) + exits * 5 + (room ? neighbors * 6 : -neighbors) - Math.min(100, depth);
        if (value > best) {
          best = value;
          choice = p;
        }
      }
      left.delete(choice);
      order.push(choice);
    }
    return order.reverse();
  }
  const distance = new Map<number, number>();
  for (const t of targets) if (!sources.includes(t)) distance.set(t, 0);
  for (const [p, d] of distance)
    for (const axis of directions)
      if (floor.has(p + axis) && !distance.has(p + axis)) distance.set(p + axis, d + 1);
  return [
    peel(false),
    peel(true),
    sinkOrder(space, targets, sources, maps),
    targets.slice().sort((a, b) => (distance.get(b) ?? 0) - (distance.get(a) ?? 0)),
  ];
}

// With every other load removed and the player free to change regions, a pair
// must still reach two distinct goals. A failed relaxation proves a deadlock.
export function pairTable(b: PushSpace, live: ReadonlySet<number>) {
  const { directions, goals, floor } = b;
  if (live.size > 160) return;
  const id = new Map([...live].map((p, i) => [p, i]));
  const code = (x: number, y: number) => Math.min(x, y) * live.size + Math.max(x, y);
  // Count separated open rooms independently of narrow stance pockets.
  const rooms = new Set([...floor].filter((p) => directions.filter((d) => floor.has(p + d)).length >= 3));
  const pairs = new Set<number>();
  const add = (a: number, b: number) => {
    const x = id.get(a),
      y = id.get(b);
    if (x !== undefined && y !== undefined && x !== y) pairs.add(code(x, y));
  };
  for (const a of goals) for (const b of goals) add(a, b);
  const cells = [...live];
  for (const k of pairs) {
    const x = cells[Math.floor(k / live.size)]!,
      y = cells[k % live.size]!;
    for (const d of directions) {
      if (x + 2 * d !== y && floor.has(x + 2 * d)) add(x + d, y);
      if (y + 2 * d !== x && floor.has(y + 2 * d)) add(y + d, x);
    }
  }
  return (a: number, b: number) => id.has(a) && id.has(b) && pairs.has(code(id.get(a)!, id.get(b)!));
}

export function pushFeatures(
  b: PushSpace,
  start: State,
  sites: number[],
  to: Maps,
  from: Maps,
  reach: Access,
  roots: () => Iterable<State>,
  single: (s: State, r: boolean) => Iterable<[Push, State]>,
  frozen: (xs: number[], player?: number) => boolean,
  experiments?: TransportExperiments,
  table?: ProofTable,
): FeatureModel<State, Push> {
  const { goals, floor, directions } = b,
    live = new Set(sites);
  // Count separated open rooms independently of narrow stance pockets.
  const rooms = new Set([...floor].filter((p) => directions.filter((d) => floor.has(p + d)).length >= 3));
  // Static open areas separated by single-file passages define strata.
  const zones: Set<number>[] = [];
  if (experiments?.hubRace === 'rooms') {
    const pending = new Set(rooms);
    for (const first of pending) {
      const zone = new Set([first]);
      for (const p of zone) {
        pending.delete(p);
        for (const d of directions) if (pending.has(p + d)) zone.add(p + d);
      }
      zones.push(zone);
    }
  }
  const pairs = pairTable(b, live);
  const plans = [packingOrders(b, goals, start.boxes, to), packingOrders(b, start.boxes, goals, from)];
  const distances = new Map<number, Map<number, number>>();
  function toward(s: State, target: State) {
    const maps = target.boxes.map((t) => {
      if (!distances.has(t)) {
        const m = new Map([[t, 0]]);
        for (const [p, n] of m)
          for (const d of directions)
            if (live.has(p + d) && floor.has(p + 2 * d) && !m.has(p + d)) m.set(p + d, n + 1);
        distances.set(t, m);
      }
      return distances.get(t)!;
    });
    return minimumAssignment(s.boxes, maps);
  }

  const bound = experiments?.projectionLimit ?? 12;
  const sides = experiments?.sideMatching
    ? [sideTable(b, goals), sideTable(b, start.boxes, start.player)]
    : undefined;
  const proofs = zoneProofs(b, start, live, reach, single, sides?.[0], table, experiments);
  const direct = experiments?.corridorFlow || experiments?.inefficient ? passages(b, goals) : undefined;
  const inverse = experiments?.inefficient ? passages(b, start.boxes) : undefined;
  const mustMove = experiments?.displacement ? displacement(b, goals) : undefined;
  const chain = new Set<number>();
  const seed = goals.find((p) => !start.boxes.includes(p));
  if (experiments?.diveReturn && seed !== undefined) {
    chain.add(seed);
    for (const p of chain) for (const d of directions) if (floor.has(p + d)) chain.add(p + d);
  }
  const ordered = [...chain].filter((p) => start.boxes.includes(p));
  function features(s: State, r: boolean): Features | null {
    const boxes = s.boxes;
    if (!r && experiments?.corridorFlow && direct?.blocked(s)) return null;
    if (!r && frozen(boxes, experiments?.sideMatching ? s.player : undefined)) return null;
    if (sides?.[Number(r)]?.possible(s) === false) return null;
    if (pairs)
      for (let i = 0; i < boxes.length; i++)
        for (let j = 0; j < i; j++) if (!pairs(boxes[i]!, boxes[j]!)) return null;
    const maps = r ? from : to,
      targets = r ? start.boxes : goals;
    const distance = minimumAssignment(boxes, maps);
    if (!Number.isFinite(distance)) return null;
    const parent = reach(s).parent;
    if (r && (experiments?.pullZone || experiments?.pullBarrier) && proofs.inverse(s, parent, bound))
      return null;
    const free = (p: number) => floor.has(p) && !boxes.includes(p);
    const counted = new Set(parent.keys());
    let regions = 1,
      roomCount = Number([...parent.keys()].some((p) => rooms.has(p)));
    for (const p of floor)
      if (!counted.has(p) && free(p)) {
        const area = new Set([p]);
        for (const q of area) for (const d of directions) if (free(q + d)) area.add(q + d);
        if (!r) {
          if (experiments?.diagonal && area.size === 1 && proofs.diagonal(s, p, bound)) return null;
          const fence = boxes.filter((x) => directions.some((d) => area.has(x + d)));
          if (
            fence.length >= 2 &&
            proofs.prove(
              s,
              fence,
              false,
              bound,
              experiments?.projectionLimit === undefined ? area : undefined,
            )
          )
            return null;
        }
        for (const q of area) counted.add(q);
        if ([...area].some((p) => rooms.has(p))) roomCount++;
        regions++;
      }
    let inaccessible = 0,
      mobility = 0,
      nearest = 0,
      nearestFree = 0,
      remaining = 0,
      landmarks = 0;
    for (const p of boxes) {
      nearest += Math.min(...maps.map((m) => m.get(p) ?? Infinity));
      if (!targets.includes(p)) {
        remaining++;
        if (r ? experiments?.freeStart : experiments?.freeGoal) {
          let freeCost = Infinity;
          for (const [i, t] of targets.entries())
            if (!boxes.includes(t)) freeCost = Math.min(freeCost, maps[i]!.get(p) ?? Infinity);
          // A parked load may have to leave its slot. This is a ranking
          // signal, not evidence of impossibility.
          nearestFree += Number.isFinite(freeCost) ? freeCost : floor.size;
        }
      }
      if (goals.includes(p) && !start.boxes.includes(p)) landmarks++;
      if (!directions.some((d) => parent.has(p + d))) inaccessible++;
      for (const d of directions)
        if (live.has(p + d) && free(p + d) && (r ? parent.has(p + d) && free(p + 2 * d) : parent.has(p - d)))
          mobility++;
    }
    // Distinguish the ability to move a load from its mere presence.
    // Negative atom IDs are disjoint from the nonnegative raster indices.
    const capabilities: number[] = [];
    let crowded = 0,
      gaps = 0;
    if (experiments?.accessNovelty || experiments?.diveA)
      for (const p of boxes) {
        let neighbors = 0;
        for (const [i, d] of directions.entries()) {
          if (boxes.includes(p + d)) neighbors++;
          if (free(p + d) && boxes.includes(p + 2 * d)) gaps++;
          if (
            live.has(p + d) &&
            free(p + d) &&
            (r ? parent.has(p + d) && free(p + 2 * d) : parent.has(p - d))
          )
            capabilities.push(-1 - p * directions.length - i);
        }
        if (neighbors >= 2) crowded++;
      }
    const prefixes = plans[Number(r)]!.map((order) => {
      const first = order.findIndex((p) => !boxes.includes(p));
      return first < 0 ? order.length : first;
    });
    const missing = ordered.findIndex((p) => !boxes.includes(p));
    return {
      returnPrefix: missing < 0 ? ordered.length : missing,
      displacements: !r ? mustMove?.(s) : undefined,
      awkward: experiments?.inefficient
        ? boxes.filter((p) => (r ? inverse : direct)?.inefficient(s, p, r, parent)).length
        : undefined,
      distance,
      nearest:
        !r && experiments?.clusterPenalty
          ? nearest +
            proofs.penalty(s, experiments.clusterPenalty, (p) =>
              Math.min(...to.map((m) => m.get(p) ?? Infinity)),
            )
          : nearest,
      nearestFree: (r ? experiments?.freeStart : experiments?.freeGoal) ? nearestFree : undefined,
      remaining,
      regions,
      rooms: roomCount,
      misplaced: targets.length - remaining - prefixes[0]!,
      hotspots: boxes.filter(
        (p) => !targets.includes(p) && directions.filter((d) => !free(p + d)).length >= 2,
      ).length,
      inaccessible,
      mobility,
      landmarks,
      spread: r ? minimumAssignment(boxes, to) : distance,
      prefixes,
      atoms: boxes,
      capabilities,
      crowded,
      gaps: gaps / 2,
      stratum: zones.length
        ? zones
            .map((z) => {
              const inside = boxes.filter((p) => z.has(p));
              return inside.length + ':' + inside.filter((p) => targets.includes(p)).length;
            })
            .join('/')
        : undefined,
    };
  }

  // A macro moves one load around corners, repositioning the actor as needed.
  // Keep all single steps, including parking actions that move away from a goal.
  function* moves(s: State, r: boolean): Generator<Transition<State, Push>> {
    if (!r && experiments?.lazyCluster && proofs.cluster(s, bound)) return;
    if (!r && experiments?.linkedZones && proofs.linked(s, bound)) return;
    const targets = r ? start.boxes : goals;
    const queue: { state: State; subject: number; position: number; actions: Push[] }[] = [];
    const focus =
      !r && experiments?.corral ? selectCorral(b, s, live, reach, single, experiments.corral) : undefined;
    for (const [push, state] of single(s, r)) {
      if (focus && (!focus.barrier.has(push.from) || !focus.area.has(push.from + push.delta))) continue;
      const subject = r ? push.from + push.delta : push.from;
      const position = r ? push.from : push.from + push.delta;
      if (!live.has(position)) continue;
      yield { state, subject, destination: position, actions: [push] };
      queue.push({ state, subject, position, actions: [push] });
    }
    const seen = new Set<string>();
    for (const { state, position, subject, actions } of queue) {
      const k = subject + '/' + position + '/' + state.player;
      if (seen.has(k)) continue;
      seen.add(k);
      if (actions.length > 1 && targets.includes(position))
        yield { state, actions, subject, destination: position };
      if (actions.length >= 12 || seen.size > 128) continue;
      for (const [a, next] of single(state, r)) {
        if ((r ? a.from + a.delta : a.from) !== position) continue;
        const dest = r ? a.from : a.from + a.delta;
        if (!live.has(dest) || dest === subject) continue;
        queue.push({ state: next, position: dest, subject, actions: r ? [a, ...actions] : [...actions, a] });
      }
    }
  }
  const key = (s: State) =>
    s.boxes
      .slice()
      .sort((a, b) => a - b)
      .join(',') +
    '/' +
    reach(s).anchor;
  function* viableRoots() {
    const limit = experiments?.rootPullLimit ?? 0;
    for (const root of roots()) {
      if (
        limit > 0 &&
        probeProjection(
          root,
          key,
          (s) => key(s) === key(start),
          function* (s) {
            for (const [a, t] of single(s, true)) if (live.has(a.from)) yield t;
          },
          limit,
        ) === 'blocked'
      )
        continue;
      yield root;
    }
  }
  return {
    key,
    solved: b.solved,
    features,
    moves,
    roots: viableRoots,
    distance: toward,
  };
}
