import { traceReadings } from './inner-voice-lineage.ts';
import { expectationFor } from './expected-coherences.ts';

type Reading = { name: string; value: string | null; prior?: { value: string | null; source: string } };
export type Assessment = {
  before: string;
  after: string;
  goal: string;
  expected: string;
  observed: string | null;
  obligations: readonly { role: string; before: boolean | null; after: boolean | null }[];
  readings: readonly Reading[];
};

// A prediction can be correct without satisfying a goal. An effect can
// teach a new relation even if the objective did not advance.
export function assessProgress(e: Assessment) {
  const { before, after, goal, expected, observed, obligations, readings } = e;
  if (
    !before ||
    !after ||
    before === after ||
    !goal ||
    !expected ||
    !obligations.length ||
    obligations.some((o) => !o.role) ||
    new Set(obligations.map((o) => o.role)).size !== obligations.length ||
    readings.some((r) => !r.name) ||
    new Set(readings.map((r) => r.name)).size !== readings.length
  )
    return null;
  const effect = !observed ? 'unknown' : expected === observed ? 'confirmed' : 'contradicted';
  const roles = (a: boolean, b: boolean) =>
    obligations.filter((o) => o.before === a && o.after === b).map((o) => o.role);
  const kept = roles(true, true),
    lost = roles(true, false),
    gained = roles(false, true),
    missing = roles(false, false);
  const progress = obligations.some((o) => o.before === null || o.after === null)
    ? 'unknown'
    : lost.length
      ? gained.length
        ? 'mixed'
        : 'loss'
      : gained.length
        ? 'gain'
        : 'unchanged';
  const preserved =
    !!kept.length &&
    !!missing.length &&
    !lost.length &&
    progress !== 'unknown' &&
    kept.every(
      (role) =>
        expectationFor('C10', before, ['acquis', goal, role], ['reste', goal, missing[0]!])?.id === 'C10',
    );
  const repeated = readings.filter(
    (r) => !!r.prior && !!r.value && r.prior.value === r.value && r.prior.source !== after,
  );
  const lineage = traceReadings(
    before,
    repeated.map((r) => ({ claim: r.name, source: r.prior!.source })),
  );
  const information = readings.some((r) => r.value && r.prior?.value && r.value !== r.prior.value)
    ? 'conflict'
    : !readings.length ||
        readings.some(
          (r) => !r.value || (r.prior && (!r.prior.value || !r.prior.source || r.prior.source === after)),
        ) ||
        lineage.unresolved.length
      ? 'unknown'
      : readings.some((r) => !r.prior)
        ? 'new'
        : 'known';
  return {
    effect,
    progress,
    information,
    kept,
    lost,
    gained,
    missing,
    preserved,
    evidence: lineage.evidence.map((e) => e.source),
    redundant: effect === 'confirmed' && progress === 'unchanged' && information === 'known',
  };
}
