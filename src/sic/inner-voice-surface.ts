import { generalizeProof, transferProof, type Schema } from './inner-voice-proof-transfer.ts';
import { compareHistories } from './inner-voice-histories.ts';
import { expectationFor } from './expected-coherences.ts';

// Only the observed relation survives. The response is a prediction for
// a compatible interface, never an instruction or a remembered destination.
export type ChangeLesson<T> = {
  sign: string;
  command: string;
  initial: string;
  result: T;
  source: string;
  before: string;
  schema: Schema;
};
const premises = (actor: string, site: string, command: string, sign: string, initial: string) => [
  ['presents', actor, initial],
  ['marked', site, sign],
  ['available', command, site],
  ['withinReach', actor, site],
];
export function learnChange<T>(
  before: string,
  source: string,
  sign: string,
  command: string,
  initial: string,
  result: T,
): ChangeLesson<T> {
  const facts = premises('carrier', 'station', command, sign, initial);
  const schema = generalizeProof(
    {
      ...Object.fromEntries(facts.map((atom, i) => [i, { atom, time: 0, parents: [], source: before }])),
      effect: {
        atom: ['reconfigure', 'carrier', 'station', command],
        parents: facts.map((_, i) => String(i)),
        time: 1,
      },
    },
    'effect',
  );
  return { sign, command, initial, result, source, before, schema };
}
export function predictChange<T>(
  lessons: ChangeLesson<T>[],
  now: string,
  actor: string,
  site: string,
  sign: string,
  command: string,
  initial: string,
  describe: (result: T) => string,
) {
  const candidates = lessons.filter(
    (t) =>
      t.sign === sign &&
      t.command === command &&
      t.initial === initial &&
      t.source !== t.before &&
      t.source !== now,
  );
  if (!candidates.length) return;
  const consensus = compareHistories(candidates, (t) => describe(t.result));
  if (consensus.status !== 'common' || !consensus.value) return;
  const law = candidates[0]!;
  if (!expectationFor('C24', now, ['origine', sign, law.source], ['utilisation', command, sign])) return;
  const facts = premises(actor, site, command, sign, initial).map((atom) => ({
    atom,
    time: 0,
    source: now,
    truth: true,
  }));
  const prediction = transferProof(law.schema, facts, 0);
  if (
    prediction.status === 'supported' &&
    prediction.answers[0]?.atom.join('/') === ['reconfigure', actor, site, command].join('/')
  )
    return law;
}
