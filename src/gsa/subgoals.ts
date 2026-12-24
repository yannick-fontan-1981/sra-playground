import type { Board } from '../sic/context-board.ts';
import { move as advance } from './contact-motion.mjs';
import { permitted } from '../sic/context-material.ts';
import { relayAxes } from '../sic/observed-relay-plan.ts';
import { contactLibrary } from '../sic/contact-library.ts';
import { bestFirst } from './best-first.ts';
import { delivered } from './delivery.ts';

// Simulate one role at a time, keeping all other occupants, hidden layers
// and support relations. A local completion is not a level credit.
const key = (b: Board) => [
  b.active, b.positions, Object.values(b.cells), JSON.stringify(b.delivery?.layers),
  b.delivery?.support?.above,
].join('|');

function placed(b: Board, i: number) {
  return b.delivery!.targets[i]!.filter(t => b.cells[t] === b.grid.roles[i]!.load).length;
}
const home = (b: Board, i: number) => b.positions[i] === b.grid.roles[i]!.goal;
function remaining(b: Board) {
  const d = b.delivery!;
  return d.targets.reduce((s, targets, i) =>
    s + 3 * (targets.length - placed(b,i)) + Number(d.arrivals.includes(i) && !home(b,i)), 0);
}

type Segment = { pose: Board; step: number[]; price: number };
function segments(b: Board, budget: number, work: { left: number }) {
  const out: Segment[] = [];
  const delivery = b.delivery!;
  for (const i of b.positions.keys()) {
    const before = placed(b, i);
    const riders = (delivery.support?.pairs ?? []).filter(([,j]) => i === j).map(([a]) => a);
    const queue = [{ state: b, moves: [] as number[] }];
    const seen = new Set([key(b)]), offered = new Set<string>();
    const gap = (i + b.positions.length - b.active) % b.positions.length;
    for (let z = 0; z < queue.length && z < 850 && work.left > 0; z++) {
      const { state, moves } = queue[z]!;
      if (moves.length + gap >= budget) continue;
      work.left--;
      for (const axis of relayAxes) {
        const p = advance(state, { actor: i, axis });
        if (!p) continue;
        const signature = key(p);
        if (seen.has(signature)) continue;
        seen.add(signature);
        const at = p.positions[i]!, path = [...moves, axis], after = placed(p, i);
        const arrived = after === delivery.targets[i]!.length && delivery.arrivals.includes(i)
          && home(p, i) && !home(b, i);
        // A helper can bridge two accessible sides. Keep the preparation
        // separate from the subsequent boarding and dismount.
        const bridge = riders.some(a => {
          const r = b.grid.roles[a]!;
          const near = (t: number) => permitted(r, b.cells[t]) || r.load === b.cells[t] || t === b.positions[a];
          return !permitted(r, b.cells[at]) && relayAxes.filter(d => near(at + d)).length >= 2;
        });
        const dismount = state.positions.some((v, j) => j !== i && v === state.positions[i]);
        if (after > before || (after === before && (arrived || bridge || dismount))) {
          // Retain the shortest witness for each local outcome in this bounded search.
          const id = [at, after, arrived, bridge, dismount].join('/');
          if (!offered.has(id)) {
            offered.add(id);
            const step = [...Array<number>(gap).fill(0), ...path];
            out.push({ pose: p, price: step.length, step });
          }
        }
        if (path.length < 32) queue.push({ state: p, moves: path });
      }
    }
  }
  return out;
}

export function composeSubgoals(b: Board, budget: number) {
  if (!b.delivery?.targets.some(t => t.length) || budget < 1) return;
  let partial: { steps: number[]; score: number } | undefined;
  const initial = remaining(b);
  for (const actor of [undefined, ...b.positions.keys()]) {
    if (actor !== undefined && !b.delivery.targets[actor]?.length) continue;
    const pose = actor === undefined ? b : contactLibrary.revise.run(b, { actor, mode: 'pull' });
    const work = { left: 160000 };
    const route = bestFirst<Board, number[]>(pose, key, state => remaining(state) * 15,
      delivered, state => {
        const options = segments(state, budget, work);
        if (state === b) for (const option of options) {
          const score = (initial - remaining(option.pose)) / option.price;
          if (score > (partial?.score ?? 0)) partial = { steps: option.step, score };
        }
        return options;
      }, budget, 3000);
    if (route?.length) return { pose, steps: route.flat(), complete: true, actor };
  }
  if (partial) return { pose: b, steps: partial.steps, complete: false, actor: undefined };
}
