import { forecastAlternatives, type ForecastSet } from './alternatives.ts';
import { compareHistories } from '../inner-voice-histories.ts';

type Response<S> = { value: string; state: S };
type Question<S> = {
  source: string;
  subject: string;
  models: readonly string[];
  start: S;
  key: (s: S) => string;
  available: (s: S) => readonly string[];
  project: (s: S, model: string, input: string) => Response<S> | undefined;
  achieved: (s: S, models: readonly string[]) => boolean;
  remaining: number;
  limit: number;
};
type Cost = { worst: number; total: number; input: string | null };
type Choice = Cost & {
  input: string;
  forecasts: ForecastSet;
  branches: { value: string; next: string | null; worst: number }[];
};

// An AND/OR search on the public state and surviving explanations. A plan
// must work for every legible answer. The policy only releases the first
// question. Its hypothetical children never become evidence of an effect.
export function contingentPlan<S>(q: Question<S>) {
  const { models, remaining, limit } = q;
  if (
    !q.source ||
    !q.subject ||
    !models.length ||
    models.length > 32 ||
    !models.every(Boolean) ||
    new Set(models).size !== models.length ||
    !Number.isSafeInteger(remaining) ||
    remaining < 1 ||
    remaining > 16 ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 100000
  )
    return;
  const memo = new Map<string, Cost | null>();
  let examined = 0,
    exhausted = false,
    choice: Choice | undefined;
  function search(s: S, ids: readonly string[], depth: number, root = false): Cost | null {
    if (q.achieved(s, ids)) return { worst: 0, total: 0, input: null };
    if (!depth) return null;
    const key = q.key(s);
    const stamp = JSON.stringify([key, ids, depth]);
    if (memo.has(stamp)) return memo.get(stamp)!;
    const inputs = q.available(s);
    if (!inputs.every(Boolean) || new Set(inputs).size !== inputs.length) return null;
    let best: Cost | null = null;
    for (const input of inputs) {
      if (++examined > limit) {
        exhausted = true;
        return null;
      }
      const answers = ids.map((model) => ({ model, result: q.project(s, model, input) }));
      const { groups, unknown } = compareHistories(answers, (a) => a.result?.value);
      if (unknown.length) continue;
      let worst = 0,
        total = ids.length;
      const branches: Choice['branches'] = [];
      for (const [value, bucket] of groups) {
        const next = bucket[0]!.result!.state;
        const after = q.key(next);
        // A reader must distinguish any consequential visible differences.
        if (
          bucket.some((a) => q.key(a.result!.state) !== after) ||
          (ids.length === bucket.length && key === after)
        )
          break;
        const b = search(
          next,
          bucket.map((a) => a.model),
          Math.min(depth, best?.worst ?? depth) - 1,
        );
        if (exhausted) return null;
        if (!b) break;
        worst = Math.max(worst, b.worst + 1);
        total += b.total;
        branches.push({ value, next: b.input, worst: b.worst });
      }
      if (branches.length !== groups.size || !branches.length) continue;
      if (best && (best.worst < worst || (best.worst === worst && best.total <= total))) continue;
      best = { input, worst, total };
      if (root) {
        const f = new Map(answers.map((a) => [a.model, a.result!.value]));
        const forecasts = forecastAlternatives({ source: q.source, subject: q.subject, input }, ids, (id) =>
          f.get(id)!,
        )!;
        choice = { input, worst, total, forecasts, branches };
      }
      if (worst === 1) break;
    }
    memo.set(stamp, best);
    return best;
  }
  const result = search(q.start, models, remaining, true);
  if (exhausted) return { status: 'incomplete', examined: limit } as const;
  if (result?.worst === 0) return { status: 'achieved', examined } as const;
  if (!choice) return { status: 'no-plan', examined } as const;
  return { status: 'plan', examined, choice: choice as Choice } as const;
}
