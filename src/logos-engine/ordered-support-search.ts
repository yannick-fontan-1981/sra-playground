export type SupportStep = [extent: number, source: number, destination: number];

// Search one declared traversal. A current selection or a refused command
// constrains only the first move, never a visit to a different arrangement.
export function searchOrderedSupports(
  initial: number[][],
  order: readonly number[],
  complete: (state: number[][]) => boolean,
  maxStates: number,
  maxDepth: number,
  admitFirst?: (source: number, destination: number) => boolean,
  preferFirst?: { source: number; destination: number },
) {
  type Node = { state: number[][]; depth: number; parent?: Node; step?: SupportStep };
  const queue: Node[] = [{ state: initial, depth: 0 }];
  const visited = new Set([JSON.stringify(initial)]);
  let expanded = 0,
    depthBound = false;
  while (expanded < queue.length && expanded < maxStates) {
    const node = queue[expanded++]!;
    if (complete(node.state)) {
      const path: SupportStep[] = [];
      for (let at: Node | undefined = node; at?.step; at = at.parent) path.push(at.step);
      return { path: path.reverse(), expanded, depthBound, stateBound: false };
    }
    if (node.depth >= maxDepth) {
      depthBound = true;
      continue;
    }
    for (const source of order) {
      const piece = node.state[source]!.at(-1);
      if (piece === undefined) continue;
      for (const destination of order) {
        if (destination === source || (node.state[destination]!.at(-1) ?? Infinity) <= piece) continue;
        if (!node.depth && admitFirst && !admitFirst(source, destination)) continue;
        const step: SupportStep = [piece, source, destination];
        const state = applySupportStep(node.state, step);
        const key = JSON.stringify(state);
        if (visited.has(key)) continue;
        visited.add(key);
        const child = { state, depth: node.depth + 1, parent: node, step };
        // A hypothesis changes first-layer ordering only. Never bypass
        // admission or suppress a shortest route through another child.
        if (!node.depth && preferFirst?.source === source && preferFirst.destination === destination)
          queue.splice(1, 0, child);
        else queue.push(child);
      }
    }
  }
  return { path: null, expanded, depthBound, stateBound: expanded < queue.length };
}

export function applySupportStep(state: number[][], [piece, source, destination]: SupportStep) {
  const next = state.slice();
  next[source] = state[source]!.slice(0, -1);
  next[destination] = [...state[destination]!, piece];
  return next;
}
