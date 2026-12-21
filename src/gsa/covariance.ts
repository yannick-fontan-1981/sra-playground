import data from './covariance.json' with { type: 'json' };
// Given a partial signed isometry inferred locally, complete only those axes on
// which all remaining source models agree. One vote per group, never per step.
export function transport(fold: number, seen: Map<number, number>, records = data) {
  if (!Number.isSafeInteger(fold) || fold < 0) throw Error('Unknown fold');
  const groups = new Map<string, typeof records>();
  for (const r of records) {
    if (r.group === fold) continue;
    const k = [r.group, r.code, r.level, r.size].join('/');
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(r);
  }
  const models = [...groups.values()].filter(
    (rows) =>
      [1, 64].every((d) => rows.filter((r) => r.axis === d).length === 1) &&
      rows.every((r) => !seen.has(r.axis) || seen.get(r.axis) === r.parity),
  );
  const evidence = [];
  if (seen.size)
    for (const axis of [1, 64]) {
      if (seen.has(axis)) continue;
      const candidates = models.flat().filter((r) => r.axis === axis);
      if (new Set(candidates.map((r) => r.parity)).size !== 1) continue;
      const { pre, post, parity, group } = candidates[0]!;
      evidence.push({ pre, post, group, axis, parity });
    }
  return evidence;
}
