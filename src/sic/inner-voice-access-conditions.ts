// Find inclusion-minimal sets of enabling effects, relative to an explicit
// accessibility model. An effect can open several edges. The caller still has
// to show how to produce and maintain it in an executable ordering.
export type Reach = { reached: ReadonlySet<number>; frontier: ReadonlySet<number> };
export type AccessCut = { effects: number[]; without: { effect: number; missing: number[] }[] };

export function accessConditions(
  destinations: readonly number[],
  explore: (active: ReadonlySet<number>) => Reach,
  limit: { effects: number; nodes: number },
) {
  if (!destinations.length || ![limit.effects, limit.nodes].every((n) => Number.isSafeInteger(n) && n >= 0))
    throw Error('Invalid access problem');
  const key = (ids: number[]) => ids.join(',');
  const queue: number[][] = [[]],
    queued = new Set(['']);
  const missing = (zone: Reach) => destinations.filter((x) => !zone.reached.has(x));
  const plans: AccessCut[] = [];
  let visited = 0;
  for (const chosen of queue) {
    if (visited >= limit.nodes) return { status: 'truncated' as const, visited };
    visited++;
    const effects = new Set(chosen);
    if (plans.some((p) => p.effects.every((x) => effects.has(x)))) continue;
    const zone = explore(effects);
    if (!missing(zone).length) {
      if (!chosen.length) return { status: 'connected' as const, visited };
      const without = chosen.map((effect) => ({
        effect,
        missing: missing(explore(new Set(chosen.filter((x) => x !== effect)))),
      }));
      if (without.every((w) => w.missing.length)) plans.push({ effects: chosen, without });
      continue;
    }
    if (chosen.length >= limit.effects) continue;
    for (const id of zone.frontier) {
      if (effects.has(id)) continue;
      const next = [...chosen, id].sort((a, b) => a - b),
        k = key(next);
      if (queued.has(k)) continue;
      if (queued.size >= limit.nodes) return { status: 'truncated' as const, visited };
      queue.push(next);
      queued.add(k);
    }
  }
  return { status: 'examined' as const, visited, plans };
}
