import { expectationFor } from './expected-coherences.ts';
import { exposureTest, reviewExposure, type Exposure } from './inner-voice-exposure.ts';
import { compareHistories } from './inner-voice-histories.ts';
import { repeat } from './inner-voice-common.ts';

// Two markings make a common intervention plausible. Its effect is
// unknown until a measured return separates the alternative orientations.
export function linkedSites(source: string, pattern: string, places: number[]) {
  const [a, b] = places;
  if (a === undefined || b === undefined) return;
  return expectationFor('C01', source, ['marque', String(a), pattern], ['marque', String(b), pattern]);
}
export function missingInterface(source: string, step: string, need: string, operation: string) {
  const dependency = [
    ['requiert', step, need],
    ['produit', operation, need],
  ];
  return (
    expectationFor('C21', source, ...dependency) &&
    expectationFor('C28', source, ...dependency, ['manque', need])
  );
}

export function freshContact(proof: string | undefined, key: string, known: string[]) {
  return (
    repeat({ repeated: !!proof, gain: false, tried: known, terminal: key, comparable: true }).verdict !==
    'redundant'
  );
}

export type OrientationTrial = {
  question: Exposure;
  test: NonNullable<ReturnType<typeof exposureTest>>;
  positions: number[];
  pattern: string;
};
export function askOrientation(
  source: string,
  origin: string,
  input: string,
  positions: number[],
  pattern: string,
  sites: number[],
  signatures: string[],
  local = false,
): OrientationTrial | undefined {
  if (
    !positions.length ||
    (!(local && positions.length === 1) && !linkedSites(source, pattern, sites)) ||
    !positions.every((p) => sites.includes(p))
  )
    return;
  const subject = JSON.stringify(positions);
  if (!expectationFor('C09', source, ['nouvelAccès', subject], ['interaction', input, subject])) return;
  const question: Exposure = {
    source,
    origin,
    subject,
    input,
    reason: pattern,
    alternatives: signatures.map((reply, k) => ({ model: String(k), reply })),
  };
  const test = exposureTest(question);
  if (test) return { question, test, positions, pattern };
}
export function decideOrientation(q: OrientationTrial, after: string, possible: number[]) {
  const verdict = compareHistories(possible, (n) => q.question.alternatives[n]?.reply);
  if (verdict.status !== 'common' || !verdict.value) return;
  const result = reviewExposure(q.question, q.test, after, verdict.value);
  if (!result?.unique) return;
  const count = Number(result.unique);
  if (
    count &&
    !expectationFor(
      'C11',
      after,
      ['intervention', q.question.input, q.question.source],
      ['changement', q.question.subject, q.question.source],
    )
  )
    return;
  return { count, source: after, review: result };
}
