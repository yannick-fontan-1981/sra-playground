import { regress } from '../sic/algebra/regression.ts';

// Group identical goal producers, index by positive effect, regress a single
// fact from every acceptable terminal. No game semantics in this index.
export function distances(edges, goals, limit) {
  const byEffect = new Map();
  for (const edge of edges) {
    const bucket = byEffect.get(edge.after) ?? [];
    bucket.push(edge);
    byEffect.set(edge.after, bucket);
  }
  const queue = [...new Set(goals)],
    paths = new Map(queue.map((k) => [k, []]));
  for (const key of queue) {
    const tail = paths.get(key);
    if (tail.length >= limit) continue;
    for (const e of byEffect.get(key) ?? []) {
      if (paths.has(e.before)) continue;
      const predecessor = regress([key], { id: String(e.i), needs: [e.before], adds: [key] });
      if (!predecessor) continue;
      paths.set(predecessor[0], [e.i, ...tail]);
      queue.push(predecessor[0]);
    }
  }
  return paths;
}
// Never splice a route through a state/action with two distinct public replies.
export function reliable(edges) {
  const index = new Map();
  for (const e of edges) {
    const key = JSON.stringify([e.before, e.i]);
    if (!index.has(key)) index.set(key, e);
    else if (index.get(key)?.after !== e.after) index.set(key, null);
  }
  return [...index.values()].filter(Boolean);
}
export function toPass(edges, root, limit) {
  const graph = reliable(edges.map((e) => ({ ...e, after: e.pass ? 'pass' : e.after }))).filter(
    (e) => e.valid || e.pass,
  );
  const paths = distances(graph, ['pass'], limit);
  return { path: paths.get(root) ?? null, reached: paths.size - 1, transitions: graph.length };
}
