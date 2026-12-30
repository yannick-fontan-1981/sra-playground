import { Sides, match, relaxedDistances } from './distances.ts';
import type { State } from '../push-step.ts';
import type { World } from './world.ts';

type Access = (site: number, operator: number) => number[];
/** Evaluate leaving a single resource pinned. The operator may approach
 * an unpinned item from any side of its current component. Once a push
 * occurs the operator's side is constrained until a walk changes it. */
function withPin(w: World, pin: number, slots: Int32Array): Access {
  const free = new Sides(w).get(pin),
    sides = new Sides(w, [pin], Math.max(32768, Math.floor(4194304 / w.goals.length)));
  const cache = new Map<number, number[]>();
  return (site, operator) => {
    const side = free[operator]!,
      key = site * w.size + side;
    const saved = cache.get(key);
    if (saved) return saved;
    const goals = new Set<number>();
    if (w.goal[site]) goals.add(slots[site]!);
    const initial = sides.get(site);
    const tried = new Set<number>();
    for (let d = 0; d < w.degree; d++) {
      const p = w.back(site, d),
        to = w.next(site, d);
      if (to < 0 || to === pin || p < 0 || free[p] !== side || tried.has(initial[p]!)) continue;
      tried.add(initial[p]!);
      for (const { site: q } of sides.routes(site, p, false)) if (w.goal[q]) goals.add(slots[q]!);
    }
    const result = [...goals];
    cache.set(key, result);
    return result;
  };
}
export function displacements(w: World) {
  const individual = new Map<number, Access>();
  const groups = new Map<string, Int32Array[]>();
  const indices = new Int32Array(w.size).fill(-1);
  w.goals.forEach((p, i) => {
    indices[p] = i;
  });
  return (state: State) => {
    const { boxes, player } = state;
    const single = new Set<number>(),
      all = new Set<number>();
    const locked = boxes.filter((b) => w.goal[b]);
    if (
      boxes.length !== w.goals.length ||
      boxes.length <= 1 ||
      boxes.length > 64 ||
      !locked.length ||
      locked.length === boxes.length
    )
      return { single, all };
    const mask = w.mask(locked),
      loose = boxes.filter((b) => !mask[b]);
    for (const pin of locked) {
      let reachable = individual.get(pin);
      if (!reachable) {
        reachable = withPin(w, pin, indices);
        individual.set(pin, reachable);
      }
      const open = loose.map((b) => reachable!(b, player).filter((j) => !mask[w.goals[j]!]));
      if (match(open, w.goals.length).size === loose.length) continue;
      const choices = boxes.filter((x) => x !== pin).map((b) => reachable!(b, player));
      if (match(choices, w.goals.length).size < choices.length) single.add(pin);
    }
    if (single.size) return { single, all: single };
    // Pin all occupied goals simultaneously. A failure of the more
    // permissive reachability problem calls for a temporary displacement.
    const key = locked.join(',');
    let d = groups.get(key);
    if (!d) {
      d = w.goals.filter((p) => !mask[p]).map((p) => relaxedDistances(w, [p], true, mask));
      if (groups.size * w.size * w.goals.length > 1048576) groups.clear();
      groups.set(key, d);
    }
    const choices = loose.map((b) => d!.flatMap((row, i) => (row[b]! >= 0 ? [i] : [])));
    if (match(choices, loose.length).size < loose.length) {
      for (const b of locked)
        for (let d = 0; d < w.degree; d++) {
          const x = w.next(b, d),
            y = w.back(b, d);
          if (x >= 0 && y >= 0 && !mask[x] && !mask[y]) {
            all.add(b);
            break;
          }
        }
    }
    return { single, all };
  };
}
