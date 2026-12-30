import { transportGraph, type PushSpace, type Push } from './push-portfolio.ts';
import { sideTable } from './transport-zones.ts';
import type { State } from './push-step.ts';
import type { Trial } from './relay-portfolio.ts';
import { supplyDeficit, supplySearch, type SupplyOptions, type SupplyModel } from './supply-search.ts';

// Track the operator component on every pull. During the deficit test
// only parked loads stay on the board. A placement, by contrast, must
// be executable with every load present.
export function supplyModel(b: PushSpace, start: State, target?: State): SupplyModel<State, Push> {
  const { reach, edges } = transportGraph(b);
  const slots = new Set(start.boxes),
    sides = sideTable(b, start.boxes, start.player);
  const from = start.boxes.map((p) => {
    const d = new Map([[p, 0]]);
    for (const [x, n] of d)
      for (const step of b.directions)
        if (!d.has(x + step) && b.floor.has(x + step) && b.floor.has(x - step)) d.set(x + step, n + 1);
    return d;
  });
  function* routes(s: State, i: number, free: Set<number>, relax: boolean) {
    type Entry = { state: State; prev?: Entry; push?: Push };
    const first = s.boxes[i]!;
    const initial = relax ? { player: s.player, boxes: [first, ...s.boxes.filter((p) => slots.has(p))] } : s;
    const index = relax ? 0 : i;
    const queue: Entry[] = [{ state: initial }],
      seen = new Set<string>(),
      found = new Set<number>();
    for (const e of queue) {
      const x = e.state.boxes[index]!,
        { anchor, parent } = reach(e.state),
        key = x + '/' + anchor;
      if (seen.has(key)) continue;
      seen.add(key);
      if (free.has(x) && !found.has(x)) {
        found.add(x);
        const actions: Push[] = [];
        if (!relax) for (let t: Entry | undefined = e; t?.push; t = t.prev) actions.push(t.push);
        yield { state: e.state, actions, slot: x };
        if (found.size === free.size) return;
      }
      for (const d of b.directions) {
        const q = x + d,
          r = q + d;
        if (!parent.has(q) || !b.floor.has(r) || e.state.boxes.includes(r)) continue;
        const boxes = e.state.boxes.slice();
        boxes[index] = q;
        queue.push({ state: { boxes, player: r }, prev: e, push: { from: q, delta: -d } });
      }
    }
  }
  const available = (s: State) => new Set(start.boxes.filter((p) => !s.boxes.includes(p)));
  return {
    key: (s) =>
      s.boxes
        .slice()
        .sort((a, b) => a - b)
        .join(',') +
      '/' +
      reach(s).anchor,
    *roots() {
      if (target) {
        yield target;
        return;
      }
      const empty = new Set([...b.floor].filter((p) => !b.goals.includes(p)));
      for (const player of empty) {
        const root = { player, boxes: b.goals };
        for (const p of reach(root).parent.keys()) empty.delete(p);
        yield root;
      }
    },
    rank(s) {
      if (sides?.possible(s) === false) return null;
      const free = available(s);
      let distance = 0;
      for (const x of s.boxes)
        if (!slots.has(x)) {
          let nearest = Infinity,
            any = Infinity;
          for (const [i, map] of from.entries()) {
            const d = map.get(x) ?? Infinity;
            any = Math.min(any, d);
            if (free.has(start.boxes[i]!)) nearest = Math.min(nearest, d);
          }
          if (!Number.isFinite(any)) return null;
          distance += Number.isFinite(nearest) ? nearest : any + b.floor.size;
        }
      return { score: 8 * distance + free.size, remaining: free.size };
    },
    deficit(s) {
      const free = available(s),
        choices: number[][] = [];
      for (const [i, p] of s.boxes.entries())
        if (!slots.has(p)) choices.push([...routes(s, i, free, true)].map((t) => t.slot));
      return supplyDeficit(choices);
    },
    *placements(s) {
      const free = available(s);
      for (const [i, p] of s.boxes.entries())
        if (!slots.has(p)) {
          const first = routes(s, i, free, false).next();
          if (!first.done && first.value.actions.length > 1) yield first.value;
        }
    },
    *moves(s) {
      for (const [a, t] of edges(s, true)) yield { state: t, actions: [a] };
    },
  };
}

export function supplyTrial(b: PushSpace, options: SupplyOptions = {}): Trial<State, Push> {
  return function* (start, target, limit, lease) {
    return yield* supplySearch(supplyModel(b, start, target), start, limit, lease, options);
  };
}
