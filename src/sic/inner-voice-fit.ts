import { expectationFor } from './expected-coherences.ts';
import { generalizeProof, transferProof, type Schema } from './inner-voice-proof-transfer.ts';
import { exposureTest, reviewExposure, type Exposure } from './inner-voice-exposure.ts';

export type FitLaw = { schema: Schema; source: string; before: string };
export type FitTest = {
  exposure: Exposure;
  test: NonNullable<ReturnType<typeof exposureTest>>;
  reuse?: string;
  premises: string[][];
};

// The proposal requires a pair of facing boundaries. A shared colour
// alone establishes neither a fit nor a transmitted motion.
export function fitTest(
  source: string,
  origin: string,
  input: string,
  subject: string,
  role: 'connect' | 'transmit' | 'transform',
  feature: string,
  prior?: FitLaw,
) {
  const at = JSON.stringify([subject, feature]);
  const actor = 'carrier',
    load = 'load/' + subject;
  const premises: string[][] = [];
  let reuse: string | undefined;
  if (role === 'transform') {
    if (!expectationFor('C09', source, ['nouvelAccès', at], ['interaction', input, at])) return;
  } else {
    if (!expectationFor('C01', source, ['marque', actor, feature], ['marque', load, feature])) return;
    if (role === 'transmit') {
      if (
        !expectationFor(
          'C22',
          source,
          ['impulsionPossible', actor, input],
          ['contactOrienté', actor, load, input],
        )
      )
        return;
      premises.push(
        ['aligned', actor, load, feature],
        ['engaged', actor, load],
        ['constrained', actor, load, input],
      );
      if (prior) {
        const result = transferProof(
          prior.schema,
          premises.map((atom) => ({ atom, source, time: 0, truth: true })),
          0,
        );
        if (
          result.status === 'supported' &&
          result.answers[0]?.atom.join('/') === ['transmit', actor, load, input].join('/')
        )
          reuse = prior.source;
      }
    }
  }
  const exposure: Exposure = {
    source,
    origin,
    input,
    subject: at,
    reason: role,
    alternatives: [
      { model: role, reply: 'effect' },
      ...(role === 'transform' ? [{ model: 'rotation', reply: 'rotated' }] : []),
      { model: 'independent', reply: 'no-effect' },
    ],
  };
  const test = exposureTest(exposure);
  if (test) return { exposure, test, premises, ...(reuse ? { reuse } : {}) };
}

export function observeFit(q: FitTest, after: string, reply: string | null) {
  const review = reviewExposure(q.exposure, q.test, after, reply);
  if (!review?.unique) return;
  const { source, input, reason } = q.exposure;
  if (review.unique !== reason) return { review };
  if (
    !expectationFor('C11', after, ['intervention', input, source], ['changement', q.exposure.subject, source])
  )
    return;
  if (reason !== 'transmit' || !q.premises.length) return { review };
  const [, actor, load] = q.premises[0]!;
  const leaves = Object.fromEntries(
    q.premises.map((atom, i) => [String(i), { atom, parents: [], source, time: 0 }]),
  );
  const schema = generalizeProof(
    {
      ...leaves,
      result: { atom: ['transmit', actor!, load!, input], parents: Object.keys(leaves), time: 1 },
    },
    'result',
  );
  return { review, law: { schema, before: source, source: after } };
}
