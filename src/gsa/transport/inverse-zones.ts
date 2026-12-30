import type { State } from '../push-step.ts';
import { Walk, ordered, type World } from './world.ts';
import type { Geometry } from './geometry.ts';
import { canonicalKey, stateOf } from './run.ts';
import type { ProofTable } from '../deadlock-proofs.ts';
import { probeProjection } from '../projection.ts';

/** A reversible pull lets the reduced problem drop that item entirely.
 * Search to exhaustion, with timeout interpreted as a live root. */
export function pullZoneDead(w: World, state: State, dist: Int32Array, limit: number) {
  if (state.boxes.some((p) => dist[p]! < 0)) return true;
  const root = stateOf(w, state);
  const q = [root],
    seen = new Set([canonicalKey(root.boxes, root.player)]);
  for (const cur of q) {
    if (cur.boxes.every((p) => w.goal[p]) || seen.size > limit) return false;
    let children: State[] = [];
    for (const { state: next, index, action } of w.steps(cur, true)) {
      if (dist[action.from]! < 0) continue;
      const b = cur.boxes[index]!,
        ret = w.next(b, action.dir);
      const area = w.walk(next);
      if (area.has(b) && ret >= 0 && !next.boxes.includes(ret)) {
        const reduced = { boxes: cur.boxes.filter((y) => y !== b), player: cur.player };
        children = [stateOf(w, reduced)];
        break;
      }
      children.push({ boxes: ordered(next.boxes), player: area.anchor });
    }
    for (const child of children) {
      if (child.boxes.every((p) => w.goal[p])) return false;
      const k = canonicalKey(child.boxes, child.player);
      if (!seen.has(k)) {
        seen.add(k);
        q.push(child);
      }
    }
  }
  return true;
}
export function liveRoots(w: World, roots: number[], dist: Int32Array, cap: number) {
  if (cap <= 0 || roots.length < 2) return roots;
  const viable = roots.filter((player) => !pullZoneDead(w, { boxes: w.start.boxes, player }, dist, cap));
  return viable.length ? viable : roots;
}

/** Negative proof for a pull goal that cannot leave its starting
 * component to reach outstanding work. Only items on its fence survive. */
export function trappedPull(g: Geometry, state: State, dist: Int32Array, limit: number, proofs?: ProofTable) {
  const w = g.w,
    origin = w.walk(state);
  if (origin.count === w.cells.length - state.boxes.length) return false;
  const fixed = w.mask(state.boxes),
    initial = fixed.slice();
  let changed = true;
  while (changed) {
    changed = false;
    for (const p of state.boxes)
      if (fixed[p])
        for (let d = 0; d < w.degree; d++) {
          const q = w.next(p, d),
            x = w.next(q, d);
          if (x >= 0 && !fixed[q] && (x === p || !fixed[x]) && dist[q]! >= 0) {
            fixed[p] = 0;
            changed = true;
            break;
          }
        }
  }
  if (state.boxes.some((p) => fixed[p] && !w.goal[p])) return true;
  const fence = state.boxes.filter((p) => !fixed[p] && g.ring[p]!.some((y) => origin.has(y)));
  const zones = w.mask(fence);
  if (!fence.length) return false;
  if (state.boxes.every((p) => w.goal[p] || zones[p]) && w.goals.every((p) => initial[p] || origin.has(p)))
    return false;
  const outside = (p: number) => p >= 0 && !origin.has(p) && !zones[p] && !fixed[p];
  const exits = w.cells.filter((p) => {
    if (outside(p)) return true;
    for (let d = 0; d < w.degree; d++) {
      const x = w.next(p, d);
      if (initial[x] && outside(x)) return true;
    }
    return false;
  });
  const walk = new Walk(w);
  function reduce(boxes: number[], p: number) {
    const blocked = fixed.slice();
    for (const b of boxes) blocked[b] = 1;
    walk.visit(p, blocked);
    return { boxes: ordered(boxes), player: walk.anchor, escaped: exits.some((x) => walk.has(x)) };
  }
  type Reduced = ReturnType<typeof reduce>;
  function* moves(s: Reduced) {
    const occ = fixed.slice();
    for (const p of s.boxes) occ[p] = 1;
    for (const { state: next, action } of w.steps(s, true, occ)) {
      if (dist[action.from]! < 0) continue;
      const child = reduce(next.boxes, next.player);
      if (child.escaped) {
        yield child;
        continue;
      }
      yield reduce(
        next.boxes.filter((b) => g.ring[b]!.some(outside)),
        next.player,
      );
    }
  }
  const rule =
    'pull-zone/' +
    state.boxes.filter((x) => fixed[x]).join(',') +
    '/' +
    w.cells.filter(outside).join(',') +
    '/' +
    exits.join(',');
  return (
    probeProjection(
      reduce(fence, state.player),
      (s) => canonicalKey(s.boxes, s.player),
      (s) => s.escaped,
      moves,
      limit,
      proofs ? { table: proofs, rule } : undefined,
    ) === 'blocked'
  );
}
