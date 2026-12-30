import { World } from './world.ts';

/** Remove fixed participants from a problem while retaining stable site IDs.
 * Any disconnected, unfinished obligation makes this projection infeasible. */
export type Task = { boxes: number[]; player: number; goals: number[]; walls: number[] };
export function projection(w: World, t: Task) {
  const wall = w.mask(t.walls);
  if (wall[t.player] || t.boxes.some((p) => wall[p]) || t.goals.some((p) => wall[p])) return;
  const edges = w.problem.edges.map((row, i) =>
    row.map((_, d) => {
      const p = w.next(i, d);
      return wall[i] || wall[p] ? -1 : p;
    }),
  );
  try {
    return new World(
      { ...w.problem, edges, goals: t.goals, start: { player: t.player, boxes: t.boxes } },
      false,
    );
  } catch (err) {
    if (err instanceof RangeError || (err instanceof Error && err.message.includes('detached'))) return;
    throw err;
  }
}
