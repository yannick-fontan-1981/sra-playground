// For a simple undirected graph, report the number of connected regions
// remaining after each possible single-vertex removal. The explicit stack
// also handles long chains without recursive calls.
export function componentCuts<T>(vertices: ReadonlySet<T>, neighbors: (p: T) => Iterable<T>) {
  type Frame = { p: T; edges: Iterator<T>; index: number; low: number; pieces: number };
  const nodes = new Map<T, Frame>(),
    stack: Frame[] = [];
  const cyclic = new Set<T>();
  let count = 0;
  function enter(p: T) {
    const frame = {
      p,
      edges: neighbors(p)[Symbol.iterator](),
      index: nodes.size,
      low: nodes.size,
      pieces: Number(stack.length > 0),
    };
    nodes.set(p, frame);
    stack.push(frame);
  }
  for (const root of vertices) {
    if (nodes.has(root)) continue;
    count++;
    enter(root);
    while (stack.length) {
      const top = stack.at(-1)!;
      const edge = top.edges.next();
      if (edge.done) {
        stack.pop();
        const parent = stack.at(-1);
        if (parent) {
          parent.low = Math.min(parent.low, top.low);
          if (top.low >= parent.index) parent.pieces++;
          // A tree edge with a return edge to the parent or an
          // ancestor belongs to a cycle. Mark both ends.
          if (top.low <= parent.index) {
            cyclic.add(top.p);
            cyclic.add(parent.p);
          }
        }
        continue;
      }
      const q = edge.value;
      if (!vertices.has(q)) continue;
      const visited = nodes.get(q);
      if (!visited) enter(q);
      else if (visited !== stack.at(-2)) top.low = Math.min(top.low, visited.index);
    }
  }
  const cuts = new Map<T, number>();
  for (const [p, node] of nodes) cuts.set(p, count - 1 + node.pieces);
  return { count, cuts, cyclic };
}
