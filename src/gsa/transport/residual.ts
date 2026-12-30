import type { State } from '../push-step.ts';
import { forwardAssignment, match, relaxedDistances } from './distances.ts';
import { Geometry, Locks } from './geometry.ts';
import { hallLevel } from './hall.ts';
import { drawBoard } from './hub-io.ts';
import type { Resolved } from './options.ts';
import { projection } from './subproblem.ts';
import { ordered, type World } from './world.ts';

export function diagram(w: World, state: State) {
  return w.stride && w.problem.height
    ? drawBoard(w, state, true)
    : JSON.stringify({ boxes: ordered(state.boxes), player: state.player });
}

export function drawResidual(w: World, state: State, walls: number[]) {
  if (!w.stride || !w.problem.height) return JSON.stringify({ state, walls });
  const grid = diagram(w, state).split('');
  for (const p of walls) {
    const label = w.labels[p]!;
    grid[(Math.floor(label / w.stride) - 1) * (w.stride - 1) + (label % w.stride) - 1] = '#';
  }
  return grid.join('');
}

export function immobilized(w: World, state: State, cfg: Resolved, locks?: Locks) {
  locks ??= new Locks(new Geometry(w), forwardAssignment(w, w.goals, cfg['exact-reach']).nearest);
  const occupied = w.mask(state.boxes),
    fixed: number[] = [];
  let misplaced = false;
  for (const p of state.boxes) {
    if (!locks.frozen(occupied, p)) continue;
    fixed.push(p);
    if (!w.goal[p] || locks.dead(occupied, p)) misplaced = true;
  }
  return { fixed: ordered(fixed), misplaced };
}
export function residual(w: World, state: State, fixed: number[]) {
  const walls = w.mask(fixed);
  const task = {
    boxes: state.boxes.filter((p) => !walls[p]),
    goals: w.goals.filter((p) => !walls[p]),
    walls: fixed,
    player: state.player,
  };
  return { task, sub: projection(w, task) };
}

/** A matching in the operator-independent relaxation is necessary, not sufficient. */
export function hasSuppliers(w: World, boxes: number[], goals: number[], walls: number[]) {
  if (boxes.length !== goals.length) return false;
  const mask = w.mask(walls);
  const rows = goals.map((g) => {
    const d = relaxedDistances(w, [g], true, mask);
    const row: number[] = [];
    for (const [i, p] of boxes.entries()) if (d[p]! >= 0) row.push(i);
    return row;
  });
  return match(rows, boxes.length).size === goals.length;
}

/** From each unmatched demand, follow eligible suppliers and their matched
 * demands. This gives the deficient set, even with different operator sides. */
export function shortage(w: World, state: State) {
  if (w.cells.length * (w.cells.length + w.degree * w.goals.length) > 16777216) return { def: 0 };
  const relation = hallLevel(w, [], true);
  const rows = state.boxes.map((p) => relation.row(p, state.player));
  const { size, slotOf, rowOf } = match(rows, w.goals.length);
  if (size === w.goals.length) return { def: 0 };
  const supply = new Set<number>();
  for (let i = 0; i < w.goals.length; i++) if (rowOf[i]! < 0) supply.add(i);
  const def = supply.size;
  for (const g of supply) {
    for (const [i, row] of rows.entries()) if (slotOf[i]! >= 0 && row.includes(g)) supply.add(slotOf[i]!);
  }
  return { def, starved: [def, ...[...supply].slice(0, 64).map((j) => w.labels[w.goals[j]!]!)] };
}

/** Preserve the original interchange envelope for a re-rooted board,
 * including short rows and alternate empty-site notation. */
export function derivedGrid(w: World, state: State, walls: number[], goals = w.goals) {
  const { rows } = w.problem,
    stride = w.stride;
  if (!rows || !stride) return drawResidual(w, state, walls);
  const sites = new Map(w.labels.map((p, i) => [p, i]));
  const targets = w.mask(goals),
    blocked = w.mask(walls),
    occ = w.mask(state.boxes);
  return (
    rows
      .map((row, y) =>
        Array.from(row, (c, x) => {
          const p = sites.get((y + 1) * stride + x + 1);
          if (p === undefined) return c;
          if (blocked[p]) return '#';
          const goal = !!targets[p] || (!w.live[p] && '.+*'.includes(c));
          if (occ[p]) return goal ? '*' : '$';
          if (p === state.player) return goal ? '+' : '@';
          return goal ? '.' : c === '-' || c === '_' ? c : ' ';
        }).join(''),
      )
      .join('\n') + '\n'
  );
}
