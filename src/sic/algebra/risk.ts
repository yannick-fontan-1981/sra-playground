// Simple Bernoulli null against one fixed alternative. Distinct groups
// must represent independent replications. Crossing 1/alpha controls the
// probability of ever rejecting the null under that assumption.
export function repeatTest(
  rows: readonly { group: string; hit: boolean }[],
  p0: number,
  p1: number,
  alpha: number,
) {
  if (![p0, p1, alpha].every((x) => x > 0 && x < 1) || p0 === p1) return;
  const seen = new Map<string, boolean>();
  let logRatio = 0;
  for (const { group, hit } of rows) {
    if (!group) return;
    if (seen.has(group)) {
      if (seen.get(group) === hit) continue;
      return { status: 'conflict' } as const;
    }
    seen.set(group, hit);
    logRatio += hit ? Math.log(p1 / p0) : Math.log((1 - p1) / (1 - p0));
    if (logRatio >= -Math.log(alpha))
      return { status: 'reject-null', observations: seen.size, logRatio } as const;
  }
  return { status: 'undecided', observations: seen.size, logRatio } as const;
}

// Finite alternatives only. Each row states a likelihood, never a posterior.
// Conditional independence is asserted by supplying distinct observation groups.
type Vector = readonly number[];
const valid = (v: Vector, n: number) =>
  v.length === n && v.every((x) => Number.isFinite(x) && 0 <= x && x <= 1);
const sum = (v: Vector) => v.reduce((a, b) => a + b, 0);
const dot = (a: Vector, b: Vector) => sum(a.map((x, i) => x * b[i]!));
export function condition(
  priors: readonly Vector[],
  observations: readonly { group: string; likelihood: Vector }[],
) {
  const n = priors[0]?.length;
  if (!n || priors.some((p) => !valid(p, n) || Math.abs(sum(p) - 1) > 1e-10)) return;
  let live = priors.map((v) => [...v]);
  const seen = new Map<string, Vector>();
  for (const { group, likelihood } of observations) {
    if (!group || !valid(likelihood, n)) return;
    const past = seen.get(group);
    if (past) {
      if (past.some((v, i) => v !== likelihood[i])) return { status: 'conflict' } as const;
      continue;
    }
    seen.set(group, likelihood);
    const next: number[][] = [];
    for (const p of live) {
      const z = dot(p, likelihood);
      if (z > 0) next.push(p.map((v, i) => (v * likelihood[i]!) / z));
    }
    if (!next.length) return { status: 'outside' } as const;
    live = next;
  }
  // The extrema of a linear risk over the convex hull occur at vertices.
  return {
    status: 'conditioned',
    live,
    groups: seen.size,
    risk: (loss: Vector) => {
      if (!valid(loss, n)) return;
      const bounds = live.map((p) => dot(p, loss));
      return { best: Math.min(...bounds), worst: Math.max(...bounds) };
    },
  } as const;
}

export function scorePredictions(trials: readonly { probability: number; success: boolean }[]) {
  if (
    !trials.length ||
    !valid(
      trials.map((t) => t.probability),
      trials.length,
    )
  )
    return;
  const mean = (f: (t: (typeof trials)[number]) => number) => sum(trials.map(f)) / trials.length;
  return {
    count: trials.length,
    mean: mean((t) => t.probability),
    frequency: mean((t) => Number(t.success)),
    brier: mean((t) => (t.probability - Number(t.success)) ** 2),
  };
}
