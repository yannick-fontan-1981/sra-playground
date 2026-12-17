import { canonical } from '../../logos-engine/canonical.ts';
import { forecastAlternatives, reviewAlternatives } from './alternatives.ts';
import { checkBudget } from './relations.ts';

export type Explanation<T> = {
  id: string;
  // A variant replaces one mechanism of the reference model.
  replaces: string;
  predict: (sample: T) => string | null;
};
export type Reading<T> = {
  sample: T;
  source: string;
  input: string;
  after: string;
  value: string | null;
  provenance: 'observation' | 'projection';
};

// Replay the raw prefix in each vocabulary. A repeated receipt counts once.
// Replaying a shorter prefix restores the earlier model, without editing a
// law in place. The causal diagnosis is relative to the supplied variants.
export function revise<T>(
  subject: string,
  versions: readonly Explanation<T>[],
  observations: readonly Reading<T>[],
  limit: number,
) {
  checkBudget(limit);
  const models = versions.map((v) => v.id);
  if (
    !subject ||
    !models.length ||
    models.length > 32 ||
    new Set(models).size !== models.length ||
    !models.every(Boolean) ||
    versions.some((v) => !v.replaces)
  )
    return;
  const seen = new Map<string, string>(),
    rejected = new Set<string>(),
    missing = new Set<string>();
  const revisions: { receipt: string; from: string | null; to: string | null; repair: string | null }[] = [];
  let active: string | null = models[0]!,
    work = 0;
  for (const reading of observations) {
    if (reading.provenance !== 'observation') continue;
    const { source, input, after, value, sample } = reading;
    const key = canonical([source, input, value, sample]);
    if (seen.has(after)) {
      if (seen.get(after) !== key) return { status: 'contradiction', receipt: after, work } as const;
      continue;
    }
    if (work + versions.length > limit) return { status: 'incomplete', work } as const;
    const q = { subject, source, input };
    const answers = new Map(versions.map((v) => [v.id, v.predict(sample)]));
    work += versions.length;
    const plan = forecastAlternatives(q, models, (id) => answers.get(id) ?? null);
    const review = plan && reviewAlternatives(plan, { ...q, after, value });
    if (!review) return;
    seen.set(after, key);
    for (const x of review.refuted) rejected.add(x);
    for (const x of review.unknown) missing.add(x);
    const live = versions.filter((t) => !rejected.has(t.id));
    // Never identify a law by default on an abstention.
    const previous: string | null = active;
    if (!active || rejected.has(active) || missing.has(active))
      active = live.length === 1 && !missing.has(live[0]!.id) ? live[0]!.id : null;
    if (previous !== active)
      revisions.push({
        receipt: after,
        from: previous,
        to: active,
        repair: active ? live[0]!.replaces : null,
      });
  }
  const live = models.filter((id) => !rejected.has(id));
  return {
    status: !live.length
      ? 'outside'
      : !seen.size
        ? 'unobserved'
        : !active
          ? 'undecided'
          : live.length > 1
            ? 'provisional'
            : 'identified',
    active,
    live,
    revisions,
    work,
    observations: seen.size,
    unknown: live.filter((id) => missing.has(id)),
  } as const;
}

// With one upcoming observable experiment per candidate, use the largest
// remaining branch to price the uncertainty. Never spend the last commands
// required for a known finish. A shared executable action can be issued now.
export function arbitrate<T>(
  versions: readonly Explanation<T>[],
  live: readonly string[],
  tests: readonly { input: string; sample: T; cost: number }[],
  choices: ReadonlyMap<string, string>,
  budget: number,
  finish: number,
  limit: number,
) {
  for (const n of [budget, finish, limit]) checkBudget(n);
  const selected = versions.filter((v) => live.includes(v.id));
  if (
    !live.length ||
    selected.length !== live.length ||
    new Set(live).size !== live.length ||
    !live.every((id) => selected.some((v) => v.id === id)) ||
    live.length > 32
  )
    return;
  const actions = new Set(live.map((id) => choices.get(id)));
  if (budget < finish) return { status: 'insufficient', work: 0 } as const;
  const action = choices.get(live[0]!);
  if (action && budget > 0 && actions.size === 1) return { status: 'act', input: action, work: 0 } as const;
  let work = 0;
  let best: { input: string; cost: number; worst: number } | undefined;
  for (const { input, sample, cost } of tests) {
    if (!input || !Number.isSafeInteger(cost) || cost < 1) return;
    if (cost + finish > budget) continue;
    if (work + live.length > limit) return { status: 'incomplete', work } as const;
    const rows = new Map(selected.map((m) => [m.id, m.predict(sample)]));
    work += rows.size;
    const forecasts = forecastAlternatives(
      { source: 'selection', subject: 'model', input },
      live,
      (id) => rows.get(id) ?? null,
    );
    if (!forecasts?.contrast) continue;
    const worst = forecasts.worstRemaining;
    if (!best || worst < best.worst || (worst === best.worst && cost < best.cost))
      best = { input, cost, worst };
  }
  return best ? ({ status: 'experiment', ...best, work } as const) : ({ status: 'abstain', work } as const);
}
