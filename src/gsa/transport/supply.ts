import { SiteCuts } from './articulation.ts';
import { ReachGroups, ReachWorkspace } from './reach-groups.ts';
import { match } from './distances.ts';
import type { World, Shift } from './world.ts';
import type { State } from '../push-step.ts';

/** Cost of leaving the already parked items undisturbed. An assignment deficit
 * is a scheduling penalty. A temporary obstruction is never a proof. */
export function supply(w: World, homes: readonly number[], legal: (p: number) => boolean, bytes: number) {
  const home = w.mask(homes);
  const sites = new Map(homes.map((p, j) => [p, 1n << BigInt(j)]));
  const size = w.ports.length,
    degree = w.degree;
  const workspace = new ReachWorkspace(size);
  const metrics = {
    supply_evals: 0,
    supply_misses: 0,
    supply_graphs: 0,
    supply_macros: 0,
    supply_macro_nodes: 0,
    supply_deferred: 0,
  };
  // Keep the reach cache independent of the graph cache. A parked set
  // can be evicted and rebuilt while its individual answers remain valid.
  const span = w.stride && w.problem.height ? w.stride * w.problem.height : w.size;
  let slots = 16;
  while (slots < 1024 && 2 * slots * span * 60 <= 8 * 1048576) slots *= 2;
  const graphs = new Map<number, ReturnType<typeof cached>>();
  const rows = new Map<number, { fixed: bigint; site: number; side: number; targets: number[] }>();
  const words = Math.max(4, Math.ceil(homes.length / 64));
  const keys = new Map<bigint, bigint>();
  let graphBytes = 0,
    rowCost = 0;
  function index(fixed: bigint) {
    let value = keys.get(fixed);
    if (value !== undefined) return value;
    value = 1n;
    let bits = fixed;
    for (let i = 0; i < words; i++) {
      value = BigInt.asUintN(64, (value ^ BigInt.asUintN(64, bits)) * 0xbf58476d1ce4e5b9n);
      value ^= value >> 31n;
      bits >>= 64n;
    }
    if (keys.size >= slots) keys.clear();
    keys.set(fixed, value);
    return value;
  }
  function build(parked: number[]) {
    const cuts = new SiteCuts(w);
    const labels = new Int32Array(size).fill(-1);
    function refresh(obstacles: number[]) {
      cuts.measure(w.mask(obstacles));
      for (const site of w.cells)
        for (let d = 0; d < degree; d++) {
          labels[site * degree + d] = cuts.side(site, w.next(site, d));
        }
    }
    refresh(parked);
    function at(site: number, side: number) {
      if (side < 0) return -1;
      const begin = site * degree;
      for (let i = begin; i < begin + degree; i++) if (labels[i] === side) return i;
      return -1;
    }
    const graph = {
      degree,
      next(v: number, d: number) {
        const site = Math.trunc(v / degree);
        if (labels[site * degree + d] !== labels[v]) return -1;
        const to = w.next(site, d);
        if (to < 0 || !legal(to)) return -1;
        return at(to, labels[to * degree + d]!);
      },
      targets: (v: number) => sites.get(Math.trunc(v / degree)) ?? 0n,
    };
    return {
      cuts,
      graph,
      at,
      labels,
      refresh,
      bytes: () => cuts.bytes + labels.byteLength + 832,
    };
  }
  function cached(fixed: bigint, parked: number[]) {
    const data = build(parked);
    const saved = new ReachGroups(size);
    return { ...data, fixed, saved, bytes: () => data.bytes() + saved.bytes };
  }
  function trim() {
    const budget = Math.max(0, bytes - baseBytes());
    while (graphs.size && graphBytes > budget / 2) {
      const key = graphs.keys().next().value!;
      graphBytes -= graphs.get(key)!.bytes();
      graphs.delete(key);
    }
    while (rows.size && graphBytes + rowCost > budget) {
      const key = rows.keys().next().value!;
      rowCost -= 176 + 8 * rows.get(key)!.targets.length;
      rows.delete(key);
    }
  }
  function deficit(state: State) {
    const { boxes, player } = state;
    const parked = boxes.filter((p) => home[p]);
    if (parked.length === boxes.length) return 0;
    metrics.supply_evals++;
    let fixed = 0n;
    for (const p of parked) fixed |= sites.get(p)!;
    const mask = index(fixed),
      slot = Number(mask >> 40n) & (slots - 1);
    let data = graphs.get(slot);
    if (!data || data.fixed !== fixed) {
      if (data) graphBytes -= data.bytes();
      data = cached(fixed, parked);
      graphs.set(slot, data);
      graphBytes += data.bytes();
      metrics.supply_graphs++;
    }
    const { cuts, graph, saved, at } = data;
    const before = saved.bytes,
      choices: number[][] = [];
    for (const p of boxes) {
      if (home[p]) continue;
      const side = cuts.side(p, player);
      if (side < 0) {
        choices.push([]);
        continue;
      }
      const location =
        BigInt.asUintN(64, (mask ^ (BigInt(w.labels[p]!) << 3n) ^ BigInt(side)) * 0x9e3779b97f4a7c15n) | 1n;
      const key = Number(((location ^ (location >> 29n)) | 1n) & 524287n);
      const hit = rows.get(key);
      if (hit && hit.fixed === fixed && hit.site === p && hit.side === side) {
        choices.push(hit.targets);
        continue;
      }
      metrics.supply_misses++;
      const found = workspace.resolve(graph, saved, at(p, side)) & ~fixed;
      const targets: number[] = [];
      for (let j = 0; j < homes.length; j++) if (found & sites.get(homes[j]!)!) targets.push(j);
      if (hit) rowCost -= 176 + 8 * hit.targets.length;
      rows.set(key, { fixed, site: p, side, targets });
      rowCost += 176 + 8 * targets.length;
      choices.push(targets);
    }
    graphBytes += saved.bytes - before;
    trim();
    return choices.length - match(choices, homes.length).size;
  }
  // A macro keeps every other load, and the source itself, blocked.
  // Share one articulation index for all candidates in this expansion.
  let scratch: ReturnType<typeof build> | undefined;
  const via = new Int32Array(size),
    direction = new Int32Array(size),
    queue = new Int32Array(size);
  function* placements(state: State) {
    if (!scratch) {
      scratch = build(state.boxes);
      trim();
    } else scratch.refresh(state.boxes);
    const { cuts, labels, at, graph } = scratch;
    for (const [index, p] of state.boxes.entries()) {
      if (home[p]) continue;
      let length = 0;
      via.fill(-2);
      function add(vertex: number, from: number, d: number) {
        if (vertex < 0 || via[vertex] !== -2) return;
        queue[length++] = vertex;
        via[vertex] = from;
        direction[vertex] = d;
      }
      for (let d = 0; d < degree; d++) {
        const to = w.next(p, d);
        if (to < 0 || cuts.anchors[to] !== cuts.anchors[state.player] || !legal(to)) continue;
        add(at(to, labels[to * degree + d]!), -1, d);
      }
      for (let i = 0; i < length; i++) {
        const v = queue[i]!,
          to = Math.trunc(v / degree);
        if (home[to]) {
          if (via[v]! >= 0) {
            const actions: Shift[] = [];
            for (let k = v; k >= 0; k = via[k]!)
              actions.push({ from: Math.trunc(k / degree), dir: w.opposite[direction[k]!]! });
            const boxes = state.boxes.slice();
            boxes[index] = to;
            metrics.supply_macros++;
            yield { state: { boxes, player: w.next(to, direction[v]!) }, actions };
          }
          break;
        }
        for (let d = 0; d < degree; d++) add(graph.next(v, d), v, d);
      }
    }
  }
  function baseBytes() {
    return workspace.bytes + keys.size * 96 + (scratch?.bytes() ?? 0) + 3 * via.byteLength;
  }
  return {
    deficit,
    placements,
    metrics,
    bytes: () => baseBytes() + graphBytes + rowCost,
  };
}
