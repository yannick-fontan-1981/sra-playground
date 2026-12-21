import { advance, type Board } from '../sic/context-board.ts';
import { passageObligations } from '../sic/context-passages.ts';
import { relayAxes } from '../sic/observed-relay-plan.ts';
import { bestFirst } from './best-first.ts';

const dist = (a: number, b: number) => Math.abs((a >> 6) - (b >> 6)) + Math.abs((a % 64) - (b % 64));
const key = (s: Board) => JSON.stringify([s.positions, s.cells, s.under]);
// A producer carries a temporary surface along a ray. Deduce the deadlines
// of the dependent roles, then find executable witnesses, charging switches.
export function rendezvous(b: Board, limit: number) {
  if (b.delivery || b.positions.length < 3) return;
  let best: number[] | undefined;
  for (const [driver, role] of b.grid.roles.entries())
    for (const axis of relayAxes) {
      const from = b.positions[driver]!;
      if (role.pass === undefined || b.cells[from + axis] !== role.load) continue;
      const ray: number[] = [];
      for (let cell = from + axis; cell in b.cells && ray.length <= limit; cell += axis) ray.push(cell);
      for (let len = 2; len <= ray.length; len++) {
        const delta = role.goal - (from + (len - 1) * axis);
        if (delta !== 0 && !relayAxes.includes(delta)) continue;
        const path = ray.slice(0, len),
          reserve = new Set(path);
        const stages = passageObligations(b, driver, path);
        if (!stages) continue;
        let state = b;
        const series: number[] = [];
        function simulate(actor: number, d: number) {
          const after = advance(state, { actor, axis: d });
          if (!after) return false;
          for (let a = state.active; a !== actor; a = (a + 1) % state.positions.length) series.push(0);
          series.push(d);
          state = after;
          return series.length <= limit;
        }
        const ok = stages.every((needs, index) => {
          if (index && !simulate(driver, axis)) return false;
          const site = path[index]!;
          if (state.cells[site] !== role.load) return false;
          for (const { actor, goals, supply } of needs) {
            const supplyRole = state.grid.roles[actor]!;
            const missing = (p: Board) => supply.filter((n) => p.cells[n] !== supplyRole.load);
            const due = (p: Board) =>
              supply.length
                ? missing(p).length === 0 && !reserve.has(p.positions[actor]!)
                : goals.includes(p.positions[actor]!);
            if (due(state)) continue;
            const h = (p: Board) => {
              const pos = p.positions[actor]!;
              if (!supply.length) return 1.5 * Math.min(...goals.map((g) => dist(g, pos)));
              const pieces = Object.keys(p.cells)
                .map(Number)
                .filter((n) => p.cells[n] === supplyRole.load && !supply.includes(n));
              return missing(p).reduce(
                (cost, n) => cost + Math.min(40, ...pieces.map((at) => 3 * dist(n, at) + dist(pos, at))),
                0,
              );
            };
            const route = bestFirst<Board, number>(
              state,
              key,
              h,
              due,
              (p) =>
                relayAxes.flatMap((step) => {
                  const dst = p.positions[actor]! + step;
                  if (dst !== site && reserve.has(dst) && !supply.includes(dst)) return [];
                  const pose = advance(p, { actor, axis: step });
                  return pose ? [{ pose, step, price: 1 }] : [];
                }),
              limit - series.length,
              9500,
            );
            if (!route || !route.every((d) => simulate(actor, d))) return false;
          }
          return true;
        });
        if (!ok || (delta && !simulate(driver, delta))) continue;
        if (
          state.grid.roles.every((r, i) => state.positions[i] === r.goal) &&
          (!best || series.length < best.length)
        )
          best = series;
      }
    }
  return best;
}
