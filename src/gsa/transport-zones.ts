import { distinctSlots, probeProjection } from './projection.ts';
import type { ProofTable } from './deadlock-proofs.ts';
import { projectionRetries } from './projection-retries.ts';
import { inverseBarriers } from './inverse-barriers.ts';
import type { PushSpace, Push } from './push-portfolio.ts';
import type { State } from './push-step.ts';
import { projectedCost } from './projection-cost.ts';

type Reach = (s: State) => { anchor: number; parent: Map<number, number> };
type Moves = (s: State, reverse: boolean) => Iterable<[Push, State]>;
export type CorralMode = 'off' | 'frontier' | 'grow' | 'maximal';

// One load and the operator's side of that load form a product graph.
// Label nodes by all goals reachable in that relaxation. In the inverse
// search a root must be reachable from the original operator component.
export function sideTable(b: PushSpace, targets: number[], initialPlayer?: number) {
  const { floor, directions } = b;
  if (floor.size > 256 || targets.length > 30) return;
  const labels = new Map<number, Map<number, number>>();
  const byCell = new Map<number, number[]>();
  const masks: number[] = [],
    predecessors: number[][] = [];
  for (const load of floor) {
    const components = new Map<number, number>(),
      ids: number[] = [];
    labels.set(load, components);
    byCell.set(load, ids);
    for (const player of floor) {
      if (player === load || components.has(player)) continue;
      const id = masks.length;
      ids.push(id);
      masks.push(0);
      predecessors.push([]);
      const area = new Set([player]);
      for (const p of area) {
        components.set(p, id);
        for (const d of directions) if (p + d !== load && floor.has(p + d)) area.add(p + d);
      }
    }
  }
  for (const p of floor) {
    for (const d of directions) {
      const from = labels.get(p)!.get(p - d),
        to = labels.get(p + d)?.get(p);
      if (from === undefined || to === undefined) continue;
      if (initialPlayer === undefined) predecessors[to]!.push(from);
      else predecessors[from]!.push(to);
    }
  }
  const queue: number[] = [];
  targets.forEach((cell, i) => {
    for (const id of byCell.get(cell) ?? []) {
      if (initialPlayer !== undefined && labels.get(cell)!.get(initialPlayer) !== id) continue;
      masks[id] = 1 << i;
      queue.push(id);
    }
  });
  for (const id of queue)
    for (const prev of predecessors[id]!) {
      const merged = masks[id]! | masks[prev]!;
      if (merged !== masks[prev]) {
        masks[prev] = merged;
        queue.push(prev);
      }
    }
  const options = (load: number, player: number) => masks[labels.get(load)?.get(player) ?? -1] ?? 0;
  return { options, possible: (s: State) => distinctSlots(s.boxes.map((p) => options(p, s.player))) };
}

// Prove that a subset of loads cannot be parked even after removing all
// unrelated loads. A small projection can expose an inaccessible diagonal
// without relying on rectangular indexing or assuming that walls are goals.
export function zoneProofs(
  b: PushSpace,
  start: State,
  live: ReadonlySet<number>,
  reach: Reach,
  single: Moves,
  sides?: ReturnType<typeof sideTable>,
  table?: ProofTable,
  variants?: { adaptiveProbes?: boolean; pullBarrier?: boolean; clusterCorners?: boolean },
) {
  const { directions, goals, floor } = b;
  const retry = variants?.adaptiveProbes ? projectionRetries() : undefined;
  const barrier = variants?.pullBarrier ? inverseBarriers(b, start.boxes, live) : undefined;
  const memo = new Map<string, boolean>();
  const key = (s: State) =>
    reach(s).anchor +
    '/' +
    s.boxes
      .slice()
      .sort((a, b) => a - b)
      .join(',');
  function prove(s: State, loads: number[], inverse: boolean, limit: number, opening?: Set<number>) {
    if (!loads.length || loads.length > 12 || limit <= 0) return false;
    const projected = { player: s.player, boxes: loads };
    const id =
      Number(inverse) +
      '/' +
      key(projected) +
      '/' +
      (opening ? 'area:' + [...opening].sort((a, b) => a - b).join(',') : '');
    const cached = memo.get(id);
    if (cached !== undefined) return cached;
    const allowance = retry?.allowance(id, limit) ?? limit;
    const verdict = probeProjection(
      projected,
      key,
      (t) => {
        if (inverse && !opening) return reach(t).parent.has(start.player);
        if (!inverse && t.boxes.every((x) => goals.includes(x))) return true;
        if (opening) {
          const free = reach(t).parent;
          for (const p of opening) if (free.has(p)) return true;
        }
        return false;
      },
      function* (t) {
        if (!inverse && sides && !sides.possible(t)) return;
        for (const [push, next] of single(t, inverse)) {
          if (live.has(inverse ? push.from : push.from + push.delta)) yield next;
        }
      },
      allowance,
      table && !opening ? { table, rule: inverse ? 'pull/start-access' : 'push/targets' } : undefined,
    );
    if (allowance) retry?.record(id, limit, verdict);
    if (verdict !== 'unknown' && memo.size < 2048) memo.set(id, verdict === 'blocked');
    return verdict === 'blocked';
  }
  function inverse(s: State, area: ReadonlyMap<number, number>, limit: number) {
    if (barrier?.frozen(s)) return true;
    if (!barrier && area.has(start.player)) return false;
    const fence = s.boxes.filter((p) => directions.some((d) => area.has(p + d)));
    if (!area.has(start.player) && prove(s, fence, true, limit)) return true;
    const required = barrier?.obligations(s, area, new Set(fence));
    return !!required && prove(s, fence, true, limit, required);
  }
  function diagonal(s: State, pocket: number, limit: number) {
    const boxes = new Set(s.boxes);
    const blocked = (p: number) => !floor.has(p) || boxes.has(p);
    const inner = (p: number) => !blocked(p) && p !== s.player && directions.every((d) => blocked(p + d));
    if (!inner(pocket)) return false;
    for (const x of directions)
      for (const y of directions) {
        if (x === y || x === -y || x + y <= 0) continue;
        const step = x + y;
        if (inner(pocket - step)) continue;
        const group = new Set<number>();
        const add = (p: number) => {
          if (boxes.has(p)) group.add(p);
        };
        add(pocket - step);
        let end = pocket;
        while (inner(end)) {
          for (const d of directions) add(end + d);
          end += step;
        }
        add(end);
        if (group.size >= 2 && prove(s, [...group], false, limit)) return true;
      }
    return false;
  }
  // Defer these probes until a state actually leaves a queue. A local
  // group need not surround a pocket (two loads beside a wall suffice).
  const adjacency = new Set(directions);
  if (variants?.clusterCorners)
    for (const x of directions) for (const y of directions) if (x !== y && x !== -y) adjacency.add(x + y);
  function* groups(s: State) {
    const pending = new Set(s.boxes);
    for (const seed of pending) {
      const group = [seed];
      pending.delete(seed);
      for (const p of group) for (const d of adjacency) if (pending.delete(p + d)) group.push(p + d);
      if (group.length >= 2 && group.length <= 5) yield group;
    }
  }
  function cluster(s: State, limit: number) {
    for (const group of groups(s)) if (prove(s, group, false, limit)) return true;
    return false;
  }
  const costs = new Map<string, number>();
  function penalty(s: State, limit: number, estimate: (p: number) => number) {
    let total = 0;
    for (const boxes of groups(s)) {
      const reduced = { player: s.player, boxes };
      const id = 'cluster/' + key(reduced);
      let extra = table?.penalty(id) ?? costs.get(id);
      if (extra === undefined && costs.size < 512) {
        const cost = projectedCost(
          reduced,
          key,
          (t) => t.boxes.every((x) => goals.includes(x)),
          function* (t) {
            for (const [a, next] of single(t, false)) if (live.has(a.from + a.delta)) yield next;
          },
          limit,
        );
        const lower = boxes.reduce((sum, p) => sum + estimate(p), 0);
        extra = cost === undefined ? 0 : Math.max(0, cost - lower);
        costs.set(id, extra);
        if (extra) table?.advise(id, extra);
      }
      total += extra ?? 0;
    }
    return total;
  }
  // Join pockets transitively through shared boundary loads. This proof
  // does not require a PI frontier and imposes no order on outside moves.
  function linked(s: State, limit: number) {
    const groups: Set<number>[] = [];
    for (const area of pockets(b, s, reach(s).parent)) {
      const fence = new Set(s.boxes.filter((p) => directions.some((d) => area.has(p + d))));
      let joined = false;
      for (let i = groups.length - 1; i >= 0; i--) {
        const other = groups[i]!;
        if (![...other].some((p) => fence.has(p))) continue;
        for (const p of other) fence.add(p);
        groups.splice(i, 1);
        joined = true;
      }
      groups.push(fence);
      if (joined && prove(s, [...fence], false, limit)) return true;
    }
    return false;
  }
  return { prove, inverse, diagonal, cluster, linked, penalty };
}

function pockets(b: PushSpace, s: State, outside: ReadonlyMap<number, number>) {
  const seen = new Set([...outside.keys(), ...s.boxes]);
  const regions: Set<number>[] = [];
  if (seen.size === b.floor.size) return regions;
  for (const p of b.floor) {
    if (seen.has(p)) continue;
    const area = new Set([p]);
    for (const q of area) {
      seen.add(q);
      for (const d of b.directions) if (b.floor.has(q + d) && !seen.has(q + d)) area.add(q + d);
    }
    regions.push(area);
  }
  return regions;
}

// A PI frontier is a set of loads that must change, whose every possible
// first move enters the inaccessible region and is executable immediately.
// Until that first move the operator cannot visit the destination, so the
// move commutes with all outside preparation. Test the property again on
// the final union, including after removing every other load.
export function selectCorral(
  b: PushSpace,
  s: State,
  live: ReadonlySet<number>,
  reach: Reach,
  single: Moves,
  mode: CorralMode,
) {
  if (mode === 'off') return;
  const { directions, goals } = b;
  const outside = reach(s).parent;
  const regions = pockets(b, s, outside);
  if (!regions.length) return;
  const index = new Map<number, number>();
  for (const [i, area] of regions.entries()) for (const p of area) index.set(p, i);
  const fences = regions.map((area) => s.boxes.filter((p) => directions.some((d) => area.has(p + d))));
  const candidates: number[][] = [];
  if (mode === 'maximal') candidates.push(regions.map((_, i) => i));
  else
    for (const [i, fence] of fences.entries()) {
      if (!fence.some((p) => directions.some((d) => outside.has(p + d)))) continue;
      candidates.push([i]);
      if (mode === 'grow')
        for (let j = i + 1; j < regions.length && candidates.length < 64; j++)
          if (fences[j]!.some((p) => fence.includes(p))) candidates.push([i, j]);
      if (candidates.length >= 64) break;
    }
  let best: { area: Set<number>; barrier: Set<number>; choices: number } | undefined;
  const tried = new Set<string>();
  for (const seed of candidates) {
    const group = new Set(seed);
    for (;;) {
      const signature = [...group].sort((a, b) => a - b).join(',');
      if (tried.has(signature)) break;
      tried.add(signature);
      const barrier = new Set<number>(),
        area = new Set<number>();
      for (const i of group) {
        for (const x of fences[i]!) barrier.add(x);
        for (const x of regions[i]!) area.add(x);
      }
      if (![...barrier].some((p) => !goals.includes(p)) && !goals.some((g) => area.has(g))) break;
      const reduced = { boxes: [...barrier], player: s.player };
      const relaxed = reach(reduced).parent;
      if ([...area].some((x) => relaxed.has(x))) break;
      let valid = true,
        choices = 0;
      const old = group.size;
      for (const [a] of single(reduced, false)) {
        const dest = a.from + a.delta;
        if (!live.has(dest)) continue;
        const neighbor = index.get(dest);
        if (neighbor !== undefined && !group.has(neighbor) && mode === 'grow') {
          group.add(neighbor);
          continue;
        }
        if (!area.has(dest) || !outside.has(a.from - a.delta)) {
          valid = false;
          break;
        }
        choices++;
      }
      if (!valid) break;
      if (group.size > old) continue;
      if (!best || choices < best.choices || (choices === best.choices && area.size < best.area.size))
        best = { area, barrier, choices };
      break;
    }
  }
  return best;
}
