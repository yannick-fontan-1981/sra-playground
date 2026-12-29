import { finish, type Search, type Lease } from './search-coordinator.ts';
import { improveSchedule } from './improve-schedule.ts';
import { compactSteps } from './compact-transport.ts';
import { featureSteps, type Policy } from './feature-search.ts';
import { factorTransport } from './factor-transport.ts';
import { sideTable } from './transport-zones.ts';
import { pushFeatures, type TransportExperiments } from './transport-features.ts';
import { minimumAssignment } from '../sic/minimum-assignment.ts';

import type { State } from './push-step.ts';
export interface PushSpace {
  floor: ReadonlySet<number>;
  goals: number[];
  directions: readonly number[];
  step(state: State, action: number): State;
  solved(state: State): boolean;
}

export type Push = { from: number; delta: number };
export type TransportMode = 'auto' | 'least-actions' | 'compact' | 'factor' | 'features' | Policy;
type Route =
  | { expanded: number; status: 'solved'; actions: Push[]; strategy: string }
  | { expanded: number; status: 'budget' | 'exhausted' };
export function transportGraph({ floor, directions }: PushSpace) {
  function reach(s: State) {
    const parent = new Map([[s.player, s.player]]);
    let anchor = s.player;
    for (const p of parent.keys())
      for (const d of directions) {
        const q = p + d;
        if (floor.has(q) && !parent.has(q) && !s.boxes.includes(q)) {
          parent.set(q, p);
          anchor = Math.min(anchor, q);
        }
      }
    return { parent, anchor };
  }
  function* edges(s: State, reverse: boolean): Generator<[Push, State]> {
    const { parent } = reach(s);
    for (const p of s.boxes)
      for (const d of directions) {
        const q = p + d;
        if (!floor.has(q) || s.boxes.includes(q)) continue;
        if (
          reverse
            ? !parent.has(q) || !floor.has(p + 2 * d) || s.boxes.includes(p + 2 * d)
            : !parent.has(p - d)
        )
          continue;
        const boxes = s.boxes.map((x) => (x === p ? q : x));
        yield [
          reverse ? { from: q, delta: -d } : { from: p, delta: d },
          { boxes, player: reverse ? p + 2 * d : p },
        ];
      }
  }
  return { reach, edges };
}
export type Tuning = { lease?: Lease<Push>; experiments?: TransportExperiments; policies?: Policy[] };
function* route(
  b: PushSpace,
  start: State,
  limit: number,
  mode: TransportMode,
  tuning: Tuning = {},
): Search<Push, Route> {
  const { floor, goals, directions } = b;
  if (
    start.boxes.length !== goals.length ||
    new Set(goals).size !== goals.length ||
    new Set(start.boxes).size !== goals.length ||
    !floor.has(start.player) ||
    start.boxes.includes(start.player) ||
    [...goals, ...start.boxes].some((p) => !floor.has(p)) ||
    directions.some((d) => !d || !directions.includes(-d))
  )
    throw Error('Expected distinct destinations and paired directions');
  const { reach, edges } = transportGraph(b);
  function* roots() {
    const remaining = new Set([...floor].filter((p) => !goals.includes(p)));
    for (const player of remaining) {
      const root = { player, boxes: goals };
      for (const p of reach(root).parent.keys()) remaining.delete(p);
      yield root;
    }
  }
  // Relax all other boxes, retaining the supporting cell for each push.
  function distances(targets: number[], reverse: boolean, available = (p: number) => floor.has(p)) {
    return targets.map((t) => {
      const dist = new Map([[t, 0]]);
      for (const [p, cost] of dist)
        for (const d of directions) {
          if (!dist.has(p + d) && available(p + d) && available(reverse ? p - d : p + 2 * d))
            dist.set(p + d, cost + 1);
        }
      return dist;
    });
  }
  const to = distances(goals, false),
    from = distances(start.boxes, true);
  // Remove anything that could move even with unlimited player access.
  // A remaining group cannot make a first move. Do not apply this proof to pulls.
  const sites = [...floor].filter((p) => to.some((m) => m.has(p)) && from.some((m) => m.has(p)));
  const viable = new Set(sites);
  const residual = new Map<string, ReturnType<typeof distances>>();
  const cuts = new Map<string, ReturnType<typeof sideTable>>();
  function frozen(boxes: number[], player?: number) {
    const fixed = new Set(boxes);
    const free = (p: number) => floor.has(p) && !fixed.has(p);
    let before: number;
    do {
      before = fixed.size;
      for (const p of fixed)
        if (directions.some((d) => free(p - d) && free(p + d) && viable.has(p + d))) fixed.delete(p);
    } while (fixed.size < before);
    for (const p of fixed) if (!goals.includes(p)) return true;
    if (!fixed.size) return false;
    // Permanent loads also remove support cells. Reserve their goals and
    // check Hall feasibility on the remaining graph, even across new cuts.
    const key = [...fixed].sort((a, b) => a - b).join(',');
    let maps = residual.get(key);
    if (!maps) {
      maps = distances(
        goals.filter((p) => !fixed.has(p)),
        false,
        free,
      );
      if (residual.size < 128) residual.set(key, maps);
    }
    const mobile = boxes.filter((p) => !fixed.has(p));
    if (!Number.isFinite(minimumAssignment(mobile, maps))) return true;
    // A parked group can cut the access graph into disconnected sides.
    // Cache the projected product graph by the *whole* fixed set.
    if (player !== undefined && floor.size <= 96 && mobile.length) {
      if (!cuts.has(key) && cuts.size < 12) {
        cuts.set(
          key,
          sideTable(
            { ...b, floor: new Set([...floor].filter(free)) },
            goals.filter((p) => !fixed.has(p)),
          ),
        );
      }
      return cuts.get(key)?.possible({ player, boxes: mobile }) === false;
    }
    return false;
  }
  if (b.solved(start)) return { status: 'solved', actions: [], expanded: 0, strategy: 'complete' };
  if (frozen(start.boxes, start.player) || !Number.isFinite(minimumAssignment(start.boxes, to)))
    return { status: 'exhausted', expanded: 0 };
  if (sideTable(b, goals)?.possible(start) === false) return { status: 'exhausted', expanded: 0 };
  let used = 0;
  // Try the true command price first when there is room for another
  // search. Keep a separate reserve for the cheaper component keys.
  if (mode === 'auto' || mode === 'least-actions') {
    const slice = mode === 'auto' ? Math.min(330000, Math.floor(limit * 0.55)) : limit;
    const priced = yield* compactSteps(b, start, sites, slice, true, tuning.lease);
    if (priced?.status === 'solved') return { ...priced, strategy: 'least-actions' };
    if (priced?.status === 'exhausted') return priced;
    if (mode === 'least-actions') {
      if (!priced && tuning.lease) return { status: 'budget', expanded: 0 };
      if (!priced) throw RangeError('Transport graph exceeds compact capacity');
      return priced;
    }
    used = priced?.expanded ?? 0;
  }
  if (mode === 'auto' || mode === 'compact') {
    const result = yield* compactSteps(
      b,
      start,
      sites,
      mode === 'auto' ? Math.min(400000, limit - used) : limit,
      false,
      tuning.lease,
    );
    if (result?.status === 'solved')
      return { ...result, expanded: used + result.expanded, strategy: 'compact-meet' };
    if (result) {
      used += result.expanded;
      if (result.status === 'exhausted' || used >= limit) return { status: result.status, expanded: used };
    }
    if (!result && tuning.lease) return { status: 'budget', expanded: used };
    if (mode === 'compact') throw RangeError('Transport graph exceeds compact capacity');
  }
  if (mode === 'auto' || mode === 'factor') {
    const trial = factorTransport(b, start, sites, Math.floor((limit - used) / 4), reach, (sub, state, n) => {
      const plan = finish(route(sub, state, n, 'features'));
      return { expanded: plan.expanded, actions: plan.status === 'solved' ? plan.actions : undefined };
    });
    if (trial.actions)
      return {
        expanded: used + trial.expanded,
        actions: trial.actions,
        status: 'solved',
        strategy: 'factor',
      };
    used += trial.expanded;
  }
  const model = pushFeatures(b, start, sites, to, from, reach, roots, edges, frozen, tuning.experiments);
  const policies = mode === 'auto' || mode === 'features' || mode === 'factor' ? undefined : [mode];
  const result = yield* featureSteps(
    model,
    start,
    { limit: limit - used, policies: tuning.policies ?? policies, experiments: tuning.experiments },
    tuning.lease,
  );
  if (result.status !== 'solved') return { expanded: used + result.expanded, status: result.status };
  return { ...result, expanded: used + result.expanded, strategy: policies?.[0] ?? 'features' };
}
export function planPushes(b: PushSpace, start: State, limit = 600000, mode: TransportMode = 'auto') {
  if (!Number.isSafeInteger(limit) || limit < 0) throw RangeError('Invalid search limit');
  return finish(pushSteps(b, start, limit, mode));
}
export function* pushSteps(
  b: PushSpace,
  start: State,
  limit: number,
  mode: TransportMode,
  tuning: Tuning = {},
) {
  const result = yield* route(b, start, limit, mode, tuning);
  if (result.status !== 'solved') return result;
  const { directions } = b;
  const { reach } = transportGraph(b);
  // Two feasible push sequences with the same displacement can have
  // very different setup costs. Preserve the full operator position
  // at a splice, since that is where the untouched suffix resumes.
  const actions =
    result.strategy === 'least-actions'
      ? result.actions
      : improveSchedule(
          start,
          result.actions,
          (s, push) => {
            const { from, delta } = push,
              dest = from + delta;
            if (b.solved(s) || !s.boxes.includes(from) || s.boxes.includes(dest) || !b.floor.has(dest))
              return;
            const { parent } = reach(s);
            let cost = 1;
            for (let p = from - delta; p !== s.player; cost++) {
              const previous = parent.get(p);
              if (previous === undefined) return;
              p = previous;
            }
            return { cost, state: { player: from, boxes: s.boxes.map((p) => (p === from ? dest : p)) } };
          },
          (s) =>
            s.boxes
              .slice()
              .sort((a, b) => a - b)
              .join(',') +
            '/' +
            s.player,
        );
  // Rebuild walking paths from the actual player position across the join.
  let state = start;
  const moves: number[] = [];
  for (const push of actions) {
    const { parent } = reach(state);
    const walk: number[] = [];
    for (let p = push.from - push.delta; p !== state.player;) {
      const prev = parent.get(p);
      if (prev === undefined) throw Error('Inaccessible support');
      walk.push(directions.indexOf(p - prev) + 1);
      p = prev;
    }
    for (const id of [...walk.reverse(), directions.indexOf(push.delta) + 1]) {
      moves.push(id);
      state = b.step(state, id);
    }
  }
  if (!b.solved(state)) throw Error('Invalid plan');
  return { ...result, actions, moves };
}
