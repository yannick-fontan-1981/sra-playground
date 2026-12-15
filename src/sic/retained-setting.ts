// One persistent setting, and independent consumers within each stage.
// For a fixed first and last setting every interior ordering has the same
// change count. Only stage boundaries need to be compared.
export function retainedSetting<T>(stages: readonly (readonly T[])[], current: T | null) {
  const groups = stages.filter((g) => g.length).map((g) => [...new Set(g)]);
  if (!groups.length) return null;
  let tails = new Map<T, number>();
  const costs = (g: T[], first: T, tail: Map<T, number>) => {
    let best = Infinity;
    for (const last of g) {
      if (g.length > 1 && last === first) continue;
      best = Math.min(best, g.length - 1 + (tail.get(last) ?? 0));
    }
    return best;
  };
  for (let i = groups.length - 1; i >= 1; i--) {
    const g = groups[i]!;
    const after = g.map((x) => costs(g, x, tails));
    const next = new Map<T, number>();
    for (const held of groups[i - 1]!)
      next.set(held, Math.min(...g.map((x, j) => after[j]! + Number(x !== held))));
    tails = next;
  }
  const first = groups[0]!;
  const options = first.map((setting) => ({
    setting,
    changes: Number(setting !== current) + costs(first, setting, tails),
  }));
  const local = options.find((t) => t.setting === current) ?? options[0]!;
  const best = options.reduce((a, b) => (a.changes <= b.changes ? a : b), local);
  return { best, local, options };
}
