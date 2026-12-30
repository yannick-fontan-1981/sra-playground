export type Penalty = { key: string; extra: number };
export function validPenalty(p: Penalty) {
  return (
    !!p &&
    typeof p.key === 'string' &&
    p.key.length > 0 &&
    p.key.length <= 512 &&
    Number.isInteger(p.extra) &&
    p.extra > 0 &&
    p.extra <= 255
  );
}

// Unit-cost BFS on a relaxed problem. Only finding a real path gives a
// numerical estimate. A cutoff or failure cannot produce a penalty.
export function projectedCost<S>(
  start: S,
  key: (s: S) => string,
  solved: (s: S) => boolean,
  moves: (s: S) => Iterable<S>,
  limit: number,
) {
  const seen = new Set([key(start)]);
  let layer = [start];
  for (let cost = 0; layer.length; cost++) {
    const next: S[] = [];
    for (const s of layer) {
      if (solved(s)) return cost;
      for (const t of moves(s)) {
        const id = key(t);
        if (seen.has(id)) continue;
        if (seen.size >= limit) return;
        seen.add(id);
        next.push(t);
      }
    }
    layer = next;
  }
}
