// A transition can modify one factor. All other factor values must be
// retained. No screen layout, action syntax or game identifier is needed.
export type FactorChanges = readonly ReadonlyMap<number, readonly number[]>[];

export function cyclesAsChanges(cycles: readonly (readonly number[])[]): FactorChanges {
  return cycles.map((values) => new Map(values.map((v, i) => [v, [values[(i + 1) % values.length]!]])));
}
export function possibleEdits(values: readonly number[], changes: FactorChanges) {
  return changes.flatMap((links, axis) =>
    (links.get(values[axis]!) ?? []).flatMap((value) => {
      if (value === values[axis]) return [];
      const next = values.slice();
      next[axis] = value;
      return [{ axis, next, key: next.join(',') }];
    }),
  );
}
// For independent effects, compute shortest paths per relation, never the
// Cartesian product of all factors. Preserve the first edit and its proof.
export function nearestUnmet<T>(
  values: readonly number[],
  changes: FactorChanges,
  targets: readonly T[],
  read: (target: T) => readonly number[],
) {
  if (values.length !== changes.length) return null;
  const paths = changes.map((links, i) => {
    const reached = new Map<number, { distance: number; first: number }>([
      [values[i]!, { distance: 0, first: values[i]! }],
    ]);
    for (const [here, path] of reached)
      for (const there of links.get(here) ?? []) {
        if (!reached.has(there))
          reached.set(there, { distance: path.distance + 1, first: path.distance ? path.first : there });
      }
    return reached;
  });
  const candidates = [];
  for (const target of targets) {
    const goal = read(target);
    if (goal.length !== values.length) continue;
    const parts = paths.map((path, i) => path.get(goal[i]!));
    if (parts.some((x) => !x)) continue;
    const distances = parts.map((x) => x!.distance);
    const axis = distances.findIndex((n) => n > 0);
    if (axis < 0) continue;
    const expected = values.slice();
    expected[axis] = parts[axis]!.first;
    const distance = distances.reduce((n, d) => n + d, 0);
    candidates.push({ target, axis, expected, distance, distances });
  }
  if (!candidates.length) return null;
  candidates.sort((a, b) => {
    if (a.distance !== b.distance) return a.distance - b.distance;
    // Among equally short paths, consume earlier independent edits first.
    for (let i = 0; i < values.length; i++) {
      const d = b.distances[i]! - a.distances[i]!;
      if (d) return d;
    }
    return 0;
  });
  const first = candidates[0]!;
  return { ...first, nearest: candidates.filter((c) => c.distance === first.distance).length };
}
