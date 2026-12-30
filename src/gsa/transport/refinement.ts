import { refineWitness, type Neighborhood } from '../refine-witness.ts';
import { improveSchedule } from '../improve-schedule.ts';
import type { State } from '../push-step.ts';
import type { Lease, Search } from '../search-coordinator.ts';
import { Geometry, Locks, sideAccess } from './geometry.ts';
import { relaxedDistances } from './distances.ts';
import { validated, canonicalKey, type Route } from './run.ts';
import { Walk, ordered, type World, type Shift } from './world.ts';

export interface Reduction {
  budget: number;
  target: number;
  lease?: Lease<Shift>;
  offset?: number;
  deadline?: number;
  stopped?: () => boolean;
  passes?: number;
}
/** Cost here is measured in physical commands, including operator walks.
 * The original replayable route is retained if the budget runs out. */
export function* shorten(
  w: World,
  route: Route,
  t: Reduction,
): Search<Shift, { route: Route; expanded: number }> {
  const start = w.start,
    walk = new Walk(w);
  const end = () => !!t.stopped?.() || performance.now() >= (t.deadline ?? Infinity);
  let incumbent = route,
    expanded = 0;
  function advance(s: State, a: Shift) {
    return { player: a.from, boxes: ordered(s.boxes.map((x) => (x === a.from ? w.next(x, a.dir) : x))) };
  }
  const key = (s: State) => canonicalKey(s.boxes, s.player);
  function apply(s: State, a: Shift) {
    const to = w.next(a.from, a.dir),
      stance = w.back(a.from, a.dir);
    if (to < 0 || stance < 0 || !s.boxes.includes(a.from) || s.boxes.includes(to)) return;
    if (!walk.visit(s.player, w.mask(s.boxes)).has(stance)) return;
    return { state: advance(s, a), cost: 1 + walk.distance[stance]! };
  }
  const take = (a: Shift[]) => {
    const newRoute = validated(w, a);
    if (newRoute && newRoute.commands.length < incumbent.commands.length) incumbent = newRoute;
  };
  if (!end() && incumbent.commands.length > t.target)
    take(improveSchedule(start, incumbent.actions, apply, key));
  if (incumbent.commands.length <= t.target || !t.budget || end()) return { route: incumbent, expanded };
  const sides = sideAccess(w),
    g = new Geometry(w),
    dist = relaxedDistances(w, w.goals, true),
    locks = new Locks(g, dist);
  const arrivals = new Map<string, Map<number, number>>();
  let occ = w.mask([]);
  const model: Neighborhood<State, Shift> = {
    key,
    advance,
    solved: (s) => w.solved(s.boxes),
    *projections(s) {
      for (let j = 0; j < s.boxes.length; j++) yield s.boxes.filter((_, i) => i !== j).join(',');
    },
    dominated(s, cost) {
      const name = s.boxes.join(',');
      let labels = arrivals.get(name);
      occ = w.mask(s.boxes);
      if (!labels) {
        if (s.boxes.some((p) => g.block(occ, p) || locks.dead(occ, p))) return true;
        labels = new Map();
        arrivals.set(name, labels);
      }
      if (s.boxes.some((p) => !w.goal[p] && sides.dead(p, s.player))) return true;
      walk.visit(s.player, occ);
      for (const [p, old] of labels) if (walk.has(p) && old + walk.distance[p]! <= cost) return true;
      labels.set(s.player, cost);
      return false;
    },
    *successors(s) {
      for (const { state, index, action } of w.steps(s, false, occ, walk)) {
        if (dist[state.boxes[index]!]! < 0) continue;
        state.boxes.sort((a, b) => a - b);
        yield { state, action, cost: 1 + walk.distance[w.back(action.from, action.dir)]! };
      }
    },
  };
  const lease = t.lease ?? { mail: [], bytes: 128 << 20 };
  for (let pass = 0; pass < (t.passes ?? 3) && expanded < t.budget && !end(); pass++) {
    arrivals.clear();
    const solver = refineWitness(
      model,
      start,
      incumbent.actions,
      incumbent.commands.length,
      t.budget - expanded,
      lease,
      (t.offset ?? 0) + expanded,
    );
    let pulse = solver.next();
    while (!pulse.done) {
      if (end()) {
        solver.return({ expanded });
        return { route: incumbent, expanded: pulse.value.expanded - (t.offset ?? 0) };
      }
      if (t.lease) yield pulse.value;
      pulse = solver.next();
    }
    expanded += pulse.value.expanded;
    if (!pulse.value.actions) break;
    const before = incumbent.commands.length;
    take(pulse.value.actions);
    if (incumbent.commands.length <= t.target || incumbent.commands.length >= before) break;
  }
  return { route: incumbent, expanded };
}
