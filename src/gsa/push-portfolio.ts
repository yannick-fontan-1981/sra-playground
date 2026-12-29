import { search, type Space } from './portfolio.ts';
import { minimumAssignment } from '../sic/minimum-assignment.ts';

import type { State } from './push-step.ts';
export interface PushSpace {
  floor: ReadonlySet<number>;
  goals: number[];
  directions: readonly number[];
  step(state: State, action: number): State;
  solved(state: State): boolean;
}

type Push = { from: number; delta: number };
export function planPushes(b: PushSpace, start: State, limit?: number) {
  const { floor, goals, directions } = b;
  if (start.boxes.length !== goals.length || directions.some((d) => !directions.includes(-d)))
    throw Error('Expected distinct destinations and paired directions');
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
  function* roots() {
    const remaining = new Set([...floor].filter((p) => !goals.includes(p)));
    for (const player of remaining) {
      const root = { player, boxes: goals };
      for (const p of reach(root).parent.keys()) remaining.delete(p);
      yield root;
    }
  }
  // Relax all other boxes, retaining the supporting cell for each push.
  function distances(targets: number[], reverse: boolean) {
    return targets.map((t) => {
      const dist = new Map([[t, 0]]);
      for (const [p, cost] of dist)
        for (const d of directions) {
          if (!dist.has(p + d) && floor.has(p + d) && floor.has(reverse ? p - d : p + 2 * d))
            dist.set(p + d, cost + 1);
        }
      return dist;
    });
  }
  const to = distances(goals, false),
    from = distances(start.boxes, true);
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
  // Remove anything that could move even with unlimited player access.
  // A remaining group cannot make a first move. Do not apply this proof to pulls.
  function frozen(boxes: number[]) {
    const fixed = new Set(boxes);
    const free = (p: number) => floor.has(p) && !fixed.has(p);
    let before: number;
    do {
      before = fixed.size;
      for (const p of fixed)
        if (directions.some((d) => free(p - d) && free(p + d))) fixed.delete(p);
    } while (fixed.size < before);
    for (const p of fixed) if (!goals.includes(p)) return true;
    return false;
  }
  const model: Space<State, Push> = {
    key: (s) =>
      s.boxes
        .slice()
        .sort((a, b) => a - b)
        .join(',') +
      '/' +
      reach(s).anchor,
    solved: b.solved,
    successors: (s) => edges(s, false),
    inverse: { roots: roots(), predecessors: (s) => edges(s, true) },
    scores(s, reverse) {
      if (!reverse && frozen(s.boxes)) return null;
      const maps = reverse ? from : to;
      const cost = minimumAssignment(s.boxes, maps);
      if (!Number.isFinite(cost)) return null;
      const missing = s.boxes.filter((p) => !(reverse ? start.boxes : goals).includes(p)).length;
      return [cost * 3, missing * 12 + cost, 0];
    },
  };
  const result = search(model, start, limit);
  if (result.status !== 'solved') return result;
  // Rebuild walking paths from the actual player position across the join.
  let state = start;
  const moves: number[] = [];
  for (const push of result.actions) {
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
  return { ...result, moves };
}
