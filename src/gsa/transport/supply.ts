import { Sides, match, movesFor } from './distances.ts';
import type { World } from './world.ts';
import type { State } from '../push-step.ts';

/** Cost of leaving the already parked items undisturbed. An assignment deficit
 * is a scheduling penalty. A temporary obstruction is never a proof. */
export function supply(w: World, homes: readonly number[], legal: (p: number) => boolean, bytes: number) {
  const home = w.mask(homes),
    columns = new Map(homes.map((p, j) => [p, j]));
  const metrics = {
    supply_evals: 0,
    supply_misses: 0,
    supply_graphs: 0,
    supply_macros: 0,
    supply_macro_nodes: 0,
    supply_deferred: 0,
  };
  const rowBytes = Math.max(4096, Math.min(262144, 4 * w.size * w.size));
  const limit = Math.max(1, Math.min(512, Math.floor(bytes / (rowBytes * 2))));
  const tables = new Map<string, { sides: Sides; cache: Map<number, number[]> }>();
  function deficit(state: State) {
    const { boxes, player } = state;
    const parked = boxes.filter((p) => home[p]);
    if (parked.length === boxes.length) return 0;
    metrics.supply_evals++;
    const key = parked.join(',');
    let data = tables.get(key);
    if (!data) {
      if (tables.size >= limit) tables.delete(tables.keys().next().value!);
      tables.set(key, (data = { sides: new Sides(w, parked, rowBytes), cache: new Map() }));
      metrics.supply_graphs++;
    }
    const { sides, cache } = data,
      choices: number[][] = [];
    for (const p of boxes) {
      if (home[p]) continue;
      const anchor = sides.get(p)[player]!;
      const k = p * w.size + anchor;
      let targets = cache.get(k);
      if (!targets) {
        const reached = new Set<number>();
        for (const x of sides.routes(p, player, true, legal)) {
          if (home[x.site]) reached.add(columns.get(x.site)!);
        }
        if (cache.size >= Math.max(16, Math.floor(rowBytes / (80 + 8 * homes.length)))) cache.clear();
        cache.set(k, (targets = [...reached]));
        metrics.supply_misses++;
      }
      choices.push(targets);
    }
    return choices.length - match(choices, homes.length).size;
  }
  function* placements(state: State) {
    const sides = new Sides(w, state.boxes, rowBytes);
    for (const [index, p] of state.boxes.entries()) {
      if (home[p]) continue;
      for (const hop of sides.routes(p, state.player, true, legal, true)) {
        if (!home[hop.site]) continue;
        if (hop.distance > 1) {
          metrics.supply_macros++;
          const boxes = state.boxes.slice();
          boxes[index] = hop.site;
          yield { state: { player: hop.player, boxes }, actions: movesFor(hop, true) };
        }
        break;
      }
    }
  }
  return { deficit, placements, metrics, bytes: () => tables.size * rowBytes * 2 };
}
