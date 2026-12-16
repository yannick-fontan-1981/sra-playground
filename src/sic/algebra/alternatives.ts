import { immutableJson } from '../../logos-engine/canonical.ts';
import { assessHypothesisPartition } from '../discriminating-experiment.ts';
import { expectationFor } from '../expected-coherences.ts';
import { compareHistories } from '../inner-voice-histories.ts';
import { adjudicate, type Trial } from '../inner-voice-refutations.ts';

// The reader owns the simulation, including its unknowns. Only the response
// to a particular test is compared. Identical responses do not merge models.
export function forecastAlternatives(
  trial: Trial,
  models: readonly string[],
  simulate: (model: string) => string | null,
) {
  if (
    !trial.source ||
    !trial.subject ||
    !trial.input ||
    !models.length ||
    models.length > 128 ||
    !models.every(Boolean) ||
    new Set(models).size !== models.length
  )
    return;
  const rows = models.map((model) => ({ model, outcome: simulate(model) }));
  if (rows.some((r) => r.outcome !== null && !r.outcome)) return;
  const { groups, unknown } = compareHistories(rows, (r) => r.outcome);
  const partitions = [...groups].map(([outcome, bucket]) => ({
    outcome,
    models: bucket.map((r) => r.model),
  }));
  const predictions = rows.flatMap((r) =>
    r.outcome === null ? [] : [{ model: r.model, values: [r.outcome] }],
  );
  // Unknown observations never increase the apparent information gain.
  const separation = unknown.length
    ? null
    : assessHypothesisPartition(partitions.map((g) => g.models.length));
  const contrast =
    !!separation &&
    separation.outcomes > 1 &&
    !!expectationFor(
      'C13',
      trial.source,
      ['disponible', trial.input],
      ...predictions.map((p) => ['prévoit', p.model, trial.input, p.values[0]!]),
    );
  return immutableJson({
    ...trial,
    predictions,
    partitions,
    unknown: unknown.map((r) => r.model),
    worstRemaining: separation?.remaining ?? models.length,
    contrast,
  });
}

export type ForecastSet = NonNullable<ReturnType<typeof forecastAlternatives>>;

// An unexplained observation is a counterexample to the current vocabulary.
// Never promote a surviving abstention to a verified explanation.
export function reviewAlternatives(
  plan: ForecastSet,
  receipt: Trial & { after: string; value: string | null },
) {
  if (!plan.predictions.length) {
    if (
      receipt.source !== plan.source ||
      receipt.subject !== plan.subject ||
      receipt.input !== plan.input ||
      !receipt.after ||
      receipt.after === plan.source
    )
      return;
  }
  const review = adjudicate(plan, receipt);
  if (!review && plan.predictions.length) return;
  const answers = review?.answers ?? [];
  const compatible = answers.filter((r) => r.status === 'compatible').map((r) => r.model);
  const refuted = answers.filter((r) => r.status === 'refuted').map((r) => r.model);
  const unknown = [...plan.unknown, ...answers.filter((r) => r.status === 'unknown').map((r) => r.model)];
  return immutableJson({
    compatible,
    refuted,
    unknown,
    outside: !compatible.length && !unknown.length,
    identified: compatible.length === 1 && !unknown.length && refuted.length ? compatible[0]! : null,
  });
}
