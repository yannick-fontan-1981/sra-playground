import { supportGraph } from './inner-voice-support.ts';

// P26. A failed forecast opposes one claim for this test only. Even
// forecasts which agree on the observed value keep their own provenance.
export type Trial = { source: string; input: string; subject: string };
export type Claim = { model: string; values: readonly string[] };
type Test = Trial & { predictions: readonly Claim[] };
type Return = Trial & { after: string; value: string | null };
const same = (a: Trial, b: Trial) => a.source === b.source && a.input === b.input && a.subject === b.subject;

export function adjudicate(test: Test, result: Return) {
  const { source, input, subject, predictions } = test;
  if (
    !source ||
    !input ||
    !subject ||
    !same(test, result) ||
    !result.after ||
    source === result.after ||
    !predictions.length ||
    new Set(predictions.map((p) => p.model)).size !== predictions.length ||
    predictions.some((p) => !p.model || !p.values.length || !p.values.every(Boolean))
  )
    return;
  const observed = result.value;
  const scope = JSON.stringify([source, subject, input, result.after]);
  const answers = predictions.map(({ model, values }) => ({
    model,
    values: [...new Set(values)],
    status: !observed
      ? ('unknown' as const)
      : values.includes(observed)
        ? ('compatible' as const)
        : ('refuted' as const),
  }));
  const alternatives = answers.filter((a) => a.status === 'compatible');
  const unique =
    alternatives.length === 1 && answers.length > 1 && answers.every((a) => a.values.length === 1)
      ? alternatives[0]!.model
      : null;
  return { scope, source, input, subject, after: result.after, observed, answers, unique };
}
export type Review = NonNullable<ReturnType<typeof adjudicate>>;

// The graph retains both the proposed replies and the dated return.
// Withdrawing the evidence for a *preference* must not erase that return.
export function explanationFor(review: Review, contrast: boolean) {
  const scope = review.scope;
  const roots = [
    { id: 'at/' + review.source, kind: 'observation' as const },
    { id: 'after/' + review.after, kind: 'observation' as const, readable: !!review.observed },
    { id: 'contrast', kind: 'assumption' as const, readable: contrast },
    ...review.answers.map((a) => ({ id: 'forecast/' + a.model, kind: 'assumption' as const })),
  ];
  const rule = { rule: 'P26', version: '1' };
  const edges = review.answers
    .filter((a) => a.status !== 'unknown')
    .map((a) => ({
      ...rule,
      claim: 'reply/' + a.model,
      all: ['at/' + review.source, 'after/' + review.after, 'forecast/' + a.model],
      negative: a.status === 'refuted',
    }));
  const excluded = review.answers.filter((a) => a.status === 'refuted').map((a) => 'exclude/' + a.model);
  for (const claim of excluded)
    edges.push({
      ...rule,
      claim,
      all: ['at/' + review.source, 'after/' + review.after, 'forecast/' + claim.slice('exclude/'.length)],
      negative: false,
    });
  if (review.unique && excluded.length === review.answers.length - 1)
    edges.push({
      ...rule,
      claim: 'prefer/' + review.unique,
      all: ['reply/' + review.unique, 'contrast', ...excluded],
      negative: false,
    });
  return supportGraph(scope, roots, edges);
}
