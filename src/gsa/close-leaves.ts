// Peel empty dead ends in a reversible unit-step graph. The caller must
// protect initial positions, destinations, switches and all other cells
// where entering a leaf has a side effect. Not valid for pulling games.
export function closeLeaves<T>(
  vertices: ReadonlySet<T>,
  neighbors: (p: T) => Iterable<T>,
  protectedCells: Iterable<T>,
) {
  const retain = new Set(protectedCells),
    remaining = new Set(vertices);
  const pending = [...vertices];
  for (const p of pending) {
    if (retain.has(p) || !remaining.has(p)) continue;
    // Count ports, including parallel edges. Even with one neighbour,
    // a pair of opposite ports can exchange a load and its operator.
    const adjacent: T[] = [];
    for (const q of neighbors(p)) {
      if (q === p || !remaining.has(q)) continue;
      adjacent.push(q);
      if (adjacent.length === 2) break;
    }
    if (adjacent.length > 1) continue;
    remaining.delete(p);
    for (const q of adjacent) pending.push(q);
  }
  return remaining;
}
