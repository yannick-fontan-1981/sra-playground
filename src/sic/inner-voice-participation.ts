import { expectationFor } from './expected-coherences.ts';
import { jointAssignments } from './inner-voice-joint-assignments.ts';
import { adjudicate, type Trial } from './inner-voice-refutations.ts';

// A shared effect is defeasible. Each participant can have responded or stayed.
// Physical readers project the public signature, including unchanged bystanders.
export function contrastParticipation(
  trial: Trial,
  count: number,
  project: (bits: readonly number[]) => string | undefined,
) {
  if (!Number.isSafeInteger(count) || count < 2 || count > 8) return;
  const projections = new Map<string, string>();
  const options = jointAssignments(
    Array.from({ length: count }, () => [0, 1]),
    [],
    [
      {
        id: 'observable',
        holds: (bits) => {
          const value = project(bits);
          if (!value) return false;
          projections.set(bits.join(''), value);
          return true;
        },
      },
    ],
    512,
  );
  if (options.status !== 'supported') return;
  const predictions = options.possible.map(({ values }) => ({
    model: values.join(''),
    values: [projections.get(values.join(''))!],
  }));
  const a = predictions[0],
    b = predictions.find((t) => t.values[0] !== a?.values[0]);
  if (
    !a ||
    !b ||
    !expectationFor(
      'C13',
      trial.source,
      ['disponible', trial.input],
      ['prévoit', a.model, trial.input, a.values[0]!],
      ['prévoit', b.model, trial.input, b.values[0]!],
    )
  )
    return;
  return { ...trial, predictions };
}
export type Participation = NonNullable<ReturnType<typeof contrastParticipation>>;
export function resolveParticipation(
  question: Participation,
  trial: Trial,
  after: string,
  value: string | null,
) {
  return adjudicate(question, { ...trial, after, value })?.unique;
}
