import { expectationFor } from './expected-coherences.ts';
import { traceReadings } from './inner-voice-lineage.ts';
import { forecastCorrection, reviewCorrection, type Correction } from './inner-voice-correction.ts';
import {
  compareExperiments,
  judgeExperiment,
  predictExperiment,
  type ExperimentProjection,
} from './inner-voice-experiment-comparison.ts';
import type { Coherence } from './coherence-library.ts';
import type { Fact, Link, Scene, Trial, EvidenceMask } from './expected-coherence.ts';

type TrialEvidence = {
  source: string;
  rules: Coherence[];
  origins: ReturnType<typeof traceReadings>['evidence'];
  projection?: ExperimentProjection;
  comparisons?: NonNullable<ReturnType<typeof compareExperiments>>[];
  correction?: Correction;
};
export type ReadingChoice = { trial: Trial; proof: TrialEvidence };

// A value belongs to an addressed measurement. A second copy of one
// observation cannot replace either endpoint of another measurement.
export function justifyReadings(at: string, facts: readonly Fact[], without?: string) {
  if (
    !at ||
    new Set(facts.map((f) => f.source)).size !== facts.length ||
    new Set(facts.map((f) => f.returned)).size !== facts.length ||
    facts.some((f) => !f.source || !f.value || !f.prior || !f.returned || f.prior === f.returned)
  )
    return;
  const readings = facts.flatMap((f) => [
    { claim: JSON.stringify(['address', f.source]), source: f.prior },
    { claim: JSON.stringify(['value', f.source, f.value]), source: f.returned },
  ]);
  const lineage = traceReadings(at, readings, without);
  if (!lineage.unresolved.length) return lineage.evidence;
}

// Each witness changes the availability of one unmeasured value or of
// all of them together. Cross this with the two possible access outcomes.
// These are distinguishing examples, not a probability distribution.
function compareInputs(at: string, goal: string, missing: string[], links: Link[], blind: boolean) {
  const samples = [null, ...missing, ...(missing.length > 1 ? [missing] : [])];
  const cases = samples.flatMap((sample) => [0, 1].map((access) => ({ sample, access })));
  const domain = {
    source: at,
    goal,
    horizon: 1,
    models: cases.map((_, i) => i),
    available: links.map((l) => l.control),
  };
  const options = links.flatMap(({ source, control }) => {
    const projection = predictExperiment(domain, {
      action: control,
      effects: cases.map((w) => [w.access]),
      readings: cases.map(({ sample }) => [
        Number(!blind && (Array.isArray(sample) ? sample.includes(source) : sample === source)),
      ]),
    });
    if (!projection?.groups) return [];
    return [{ source, control, projection, gain: Number(!!projection.contrast) }];
  });
  if (!options.length || options.length !== links.length) return;
  const comparisons: NonNullable<ReturnType<typeof compareExperiments>>[] = [];
  let best = options[0]!;
  for (const candidate of options.slice(1)) {
    const result = compareExperiments(best.projection, candidate.projection);
    if (!result) return;
    comparisons.push(result);
    if (result.information === 'second-finer') best = candidate;
  }
  return {
    best,
    comparisons,
    alternatives: options.map(({ source, control, gain }) => ({ control, source, gain })),
  };
}

export function chooseReading(
  at: string,
  scene: Scene,
  facts: readonly Fact[],
  excluded: ReadonlySet<string>,
  mask: EvidenceMask = 'all',
  without?: string,
): ReadingChoice | null {
  const { sources, links, choices, requests } = scene;
  if (
    !at ||
    !sources.length ||
    sources.some((s) => !s) ||
    new Set(sources).size !== sources.length ||
    choices.some((c) => !c.control || !c.value) ||
    new Set(choices.map((c) => c.control)).size !== choices.length
  )
    return null;
  const known = facts.filter((f) => sources.includes(f.source)),
    origins = justifyReadings(at, known, without);
  if (!origins) return null;
  const missing = sources.filter((id) => !known.some((f) => f.source === id));
  const rules: Coherence[] = known.length ? ['C24'] : [];
  const proof: TrialEvidence = { source: at, rules, origins };
  if (choices.length) {
    if (missing.length || requests.length !== 1 || mask === 'without-value') return null;
    const source = requests[0]!;
    const fact = known.find((f) => f.source === source);
    if (!fact) return null;
    const alternatives = choices.map((c) => {
      const match = expectationFor(
        'C01',
        at,
        ['marque', 'reading/' + source, fact.value],
        ['marque', 'response/' + c.control, c.value],
      );
      return { control: c.control, source, gain: Number(!!match) };
    });
    // Removing access to one button must not resolve a visual ambiguity.
    const matches = alternatives.filter((a) => a.gain === 1);
    if (matches.length !== 1 || excluded.has(matches[0]!.control)) return null;
    rules.push('C01');
    return {
      proof,
      trial: {
        kind: 'reply',
        source,
        control: matches[0]!.control,
        known,
        alternatives,
        expected: 'request advances or completion is credited',
        rival: 'passive indication or unrelated selector',
      },
    };
  }
  if (!missing.length || requests.length) return null;
  const goal = JSON.stringify(['read', ...sources]);
  const offered = links.filter(
    (l) =>
      l.control &&
      sources.includes(l.source) &&
      !excluded.has(l.control) &&
      links.filter((k) => k.control === l.control).length === 1,
  );
  const analysis = compareInputs(at, goal, missing, offered, mask === 'without-gain');
  if (!analysis) return null;
  const { best, alternatives, comparisons } = analysis;
  const { source, control, projection } = best;
  proof.projection = projection;
  proof.comparisons = comparisons;
  if (!missing.includes(source))
    return {
      proof,
      trial: {
        kind: 'reconfigure',
        source,
        control,
        known,
        alternatives,
        expected: 'a missing source becomes reachable',
        rival: 'the association remains fixed',
      },
    };
  if (projection.contrast) rules.push('C13');
  if (known.length) {
    const held = known.map((f) => f.source);
    const targets = held.map((role) =>
      expectationFor('C10', at, ['acquis', goal, role], ['reste', goal, source]),
    );
    if (!targets.every((t) => t?.probe[1] === source)) return null;
    rules.push('C10');
    // Correct only the outstanding role targeted by this one command.
    // Other unknown roles remain outstanding, without assuming their order.
    const correction = forecastCorrection({
      source: at,
      goal,
      required: [...held, source],
      fixed: held,
      occupants: [
        ...known.map((f) => ({ member: 'record/' + f.source, at: f.source })),
        { member: 'trial', at: null },
      ],
      changes: [{ member: 'trial', at: source }],
      remaining: 1,
    });
    if (!correction) return null;
    proof.correction = correction;
    rules.push('C27');
  }
  return {
    proof,
    trial: {
      kind: 'measure',
      source,
      control,
      known,
      alternatives,
      expected: 'the linked source changes and a value is visible',
      rival: 'a repeated or unavailable measurement',
    },
  };
}

// Judge access and reading independently. In particular, an observed
// split never supplies a value for a source whose indicator did not move.
export function reviewReading(
  choice: ReadingChoice,
  after: string,
  next: Scene | null,
  facts: readonly Fact[],
  readable: boolean,
) {
  const { proof, trial } = choice,
    plan = proof.projection;
  if (!plan || !next || !after || after === proof.source || trial.control !== plan.action) return;
  const acquired = facts.some(
    (f) => f.source === trial.source && f.prior === proof.source && f.returned === after,
  );
  const linked = next.links.filter((l) => next.links.filter((x) => x.control === l.control).length === 1);
  const access =
    next.choices.length || !next.sources.length || !linked.length
      ? null
      : next.sources.every((s) => linked.some((l) => l.source === s));
  const result = judgeExperiment(plan, {
    source: proof.source,
    after,
    action: trial.control,
    horizon: 1,
    effect: access === null ? null : [Number(access)],
    reading: readable ? [Number(acquired)] : null,
  });
  const correction = proof.correction;
  const retained = trial.known
    .filter((prior) =>
      facts.some(
        (f) =>
          f.source === prior.source &&
          f.value === prior.value &&
          f.prior === prior.prior &&
          f.returned === prior.returned,
      ),
    )
    .map((f) => f.source);
  const update = correction
    ? reviewCorrection(
        correction,
        1,
        readable
          ? {
              source: after,
              goal: correction.goal,
              present: acquired ? [...retained, trial.source] : retained,
            }
          : null,
      )
    : null;
  return { access, acquired: readable ? acquired : null, result, update };
}
