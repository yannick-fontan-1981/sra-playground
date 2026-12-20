import { algebra } from './gsa-modules.ts';
import { stage } from './gsa-composition.ts';
import type { Truth } from './algebra/inference.ts';
import type { Relation } from './algebra/relations.ts';

export type Review = NonNullable<ReturnType<typeof algebra.alternatives.reviewAlternatives>>;
const { row, select, project } = algebra.relations;
const { quantify } = algebra.inference;

// The review is a finite, closed set for this trial only. Keep an unknown
// distinct from a counterexample and retain the source of every judgement.
const compare = stage('V02', (args: Parameters<typeof algebra.alternatives.reviewAlternatives>) => {
  const review = algebra.alternatives.reviewAlternatives(...args);
  if (review) return { review, source: args[1].after };
});
const ledger = stage('D02', ({ review, source }: { review: Review; source: string }) => ({
  review,
  rows: (['compatible', 'refuted', 'unknown'] as const).flatMap((status) =>
    review[status].map((model) => row({ model, status }, source)),
  ),
}));
const negative = stage('G02', ({ review, rows }: { review: Review; rows: Relation }) => ({
  review,
  refuted: project(select(rows, { status: 'refuted' }), ['model']),
}));
const counterexamples = stage('F02', ({ review, refuted }: { review: Review; refuted: Relation }) => ({
  review,
  refuted: refuted.map((x) => x.values.model as string),
}));
const outside = stage('V07', ({ review, refuted }: { review: Review; refuted: string[] }) => ({
  ...review,
  refuted,
  outside: !review.compatible.length && !review.unknown.length,
}));
export const feedbackParts = { compare, ledger, negative, counterexamples, outside };
export const feedback = compare.then(ledger).then(negative).then(counterexamples).then(outside);
export const forecast = stage('L01', (args: Parameters<typeof algebra.alternatives.forecastAlternatives>) =>
  algebra.alternatives.forecastAlternatives(...args),
);
export const prove = stage('E03', (args: Parameters<typeof algebra.inference.witnesses>) =>
  algebra.inference.witnesses(...args),
);

// Compare only returns for the same scoped command. Absence is not confirmation.
export const agreement = stage('E04', (effects: readonly string[]) => {
  if (!effects.length) return;
  const evidence = effects.map(
    (e): Truth => (e === 'change' ? 'supported' : e === 'still' ? 'refuted' : 'unknown'),
  );
  return quantify(evidence, 'all');
});
