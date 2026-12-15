import { testPersistence, type Intervention } from './selective-dependence.ts';

// A task changes a resource and may leave the settings intact. Compare
// only permutations certified feasible by the calling physical planner.
export function settingOrder<T>(
  fact: Intervention | undefined,
  ref: string,
  now: number[],
  paths: T[][],
  project: (item: T) => number[],
  command: (item: T) => { key: string; changes: number },
  price: (index: number, a: number, b: number) => number,
) {
  const prior = paths[0];
  if (!fact || !prior?.length || paths.length < 2) return;
  function score(path: T[]) {
    let from = now.slice(0, -1),
      cost = 0;
    for (const item of path) {
      const to = project(item);
      if (to.length !== from.length) return Infinity;
      for (const [i, v] of to.entries()) {
        const amount = price(i, from[i]!, v);
        if (!Number.isFinite(amount) || amount < 0) return Infinity;
        cost += amount;
      }
      from = to;
    }
    return cost;
  }
  const baseline = score(prior);
  let best = baseline,
    chosen = prior;
  for (const path of paths.slice(1)) {
    if (path.length !== prior.length) continue;
    const cost = score(path);
    if (cost < best) {
      best = cost;
      chosen = path;
    }
  }
  if (chosen === prior || !Number.isFinite(baseline)) return;
  const edit = command(chosen[0]!);
  const protectedAxis = project(chosen[0]!).findIndex((v, i) => i !== edit.changes && now[i] === v);
  if (protectedAxis < 0 || edit.key === command(prior[0]!).key) return;
  const trial = testPersistence(fact, ref, now, edit.key, protectedAxis);
  if (!trial) return;
  return { chosen, trial: { ...trial, baseline, best, original: command(prior[0]!).key } };
}
