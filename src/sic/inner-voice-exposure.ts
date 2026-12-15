import { expectationFor } from './expected-coherences.ts';
import { compareHistories } from './inner-voice-histories.ts';
import { adjudicate, type Review } from './inner-voice-refutations.ts';

export type Alternative = { model: string; reply: string };
export type Exposure = {
  subject: string;
  input: string;
  source: string;
  reason: string;
  origin: string;
  alternatives: Alternative[];
};

// Two readings of the same trace are useful only if an available intervention
// can make their answers differ. Equal answers don't merge the histories.
export function exposureTest(q: Exposure) {
  const { subject, input, source, reason, origin, alternatives } = q;
  if (
    !subject ||
    !input ||
    !source ||
    !reason ||
    !origin ||
    alternatives.length < 2 ||
    alternatives.some((x) => !x.model || !x.reply) ||
    new Set(alternatives.map((t) => t.model)).size !== alternatives.length
  )
    return;
  const contrast = compareHistories(alternatives, (h) => h.reply);
  if (contrast.status !== 'different' || contrast.unknown.length) return;
  if (!expectationFor('C24', source, ['origine', reason, origin], ['utilisation', input, reason])) return;
  if (
    !expectationFor(
      'C13',
      source,
      ['disponible', input],
      ...alternatives.map((t) => ['prévoit', t.model, input, t.reply]),
    )
  )
    return;
  return {
    source,
    input,
    subject,
    predictions: alternatives.map(({ model, reply }) => ({ model, values: [reply] })),
  };
}

export function reviewExposure(
  q: Exposure,
  test: Parameters<typeof adjudicate>[0] | undefined,
  after: string,
  value: string | null,
): Review | undefined {
  const expected = exposureTest(q);
  if (!test || !expected || JSON.stringify(expected) !== JSON.stringify(test)) return;
  return adjudicate(test, { input: q.input, subject: q.subject, source: q.source, after, value });
}
