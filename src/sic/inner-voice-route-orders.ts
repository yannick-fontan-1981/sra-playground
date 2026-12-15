// P22. Compare alternative orders of motion on one finite directed graph.
// The distance to the receiver belongs to a configuration. Travel time
// belongs to a route and an admission history. Never merge these quantities.
type Topology = {
  sites: readonly string[];
  active: ReadonlySet<string>;
  starts: readonly string[];
  target: string;
  neighbors: (site: string) => readonly string[];
  orders: readonly (readonly number[])[];
  advance: (from: string, to: string, time: number) => number | null;
};

export function routeOrders(graph: Topology) {
  const names = [...new Set([...graph.sites, ...graph.starts, graph.target])];
  const index = new Map(names.map((p, i) => [p, i]));
  const n = names.length;
  const initial = Uint8Array.from(names, (id) => Number(graph.active.has(id)));
  const forward = names.map((site) => graph.neighbors(site).map((id) => index.get(id) ?? -1));
  const reversed = names.map(() => [] as number[]);
  forward.forEach((edges, i) => {
    for (const j of edges) if (j >= 0) reversed[j]!.push(i);
  });
  const starts = graph.starts.map((id) => index.get(id)!);
  const end = index.get(graph.target)!;
  const distance = new Int32Array(n),
    queue = new Int32Array(n);
  function project(start: number, order: readonly number[]) {
    let current = start;
    if (distance[current] === -1) return null;
    let at = 0;
    while (current !== end) {
      const nextDistance = distance[current]! - 1;
      let selected = -1;
      for (const slot of order) {
        const to = forward[current]![slot];
        if (to !== undefined && to >= 0 && distance[to] === nextDistance) {
          selected = to;
          break;
        }
      }
      if (selected < 0) return null;
      const tick = graph.advance(names[current]!, names[selected]!, at);
      if (tick === null || !Number.isSafeInteger(tick) || tick < at) return null;
      current = selected;
      at = tick;
    }
    return at;
  }
  return (toggles: readonly string[]) => {
    const active = initial.slice();
    for (const site of toggles) {
      const i = index.get(site);
      if (i === undefined) return graph.orders.map(() => starts.map(() => null));
      active[i] = 1 - active[i]!;
    }
    distance.fill(-1);
    distance[end] = 0;
    queue[0] = end;
    let size = 1;
    for (let i = 0; i < size; i++) {
      const to = queue[i]!;
      for (const from of reversed[to]!) {
        if (!active[from] || distance[from] !== -1) continue;
        distance[from] = distance[to]! + 1;
        queue[size++] = from;
      }
    }
    return graph.orders.map((order) => starts.map((start) => project(start, order)));
  };
}
