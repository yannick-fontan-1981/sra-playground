import { compareContinuations, issuedConsensus } from './inner-voice-continuations.ts';
import {
  compareExperiments,
  predictExperiment,
  judgeExperiment,
} from './inner-voice-experiment-comparison.ts';
import { usefulExperiment } from './inner-voice-information.ts';

export type Probe = {
  command: string;
  channel: string;
  reach: number;
  bounds: string;
};
export type Response = { channel: string; source: string };

// Two competing explanations of the public responses. The first restricts
// action to the channels already witnessed. The other extends it to peers.
export function compareReach(
  source: string,
  probes: readonly Probe[],
  responses: readonly Response[],
  remaining: number,
) {
  const available = probes.map((p) => p.command);
  if (
    !source ||
    !Number.isSafeInteger(remaining) ||
    remaining < 2 ||
    probes.length < 2 ||
    new Set(available).size !== available.length ||
    new Set(probes.map((p) => p.channel)).size < 2 ||
    probes.some(
      (p) => !p.command || !p.channel || !p.bounds || !Number.isSafeInteger(p.reach) || p.reach < 1,
    ) ||
    responses.some((r) => !r.channel || !r.source)
  )
    return;
  const domain = { source, goal: 'measure_control_response', horizon: 1, models: [0, 1], available };
  const tests: {
    probe: Probe;
    prediction: NonNullable<ReturnType<typeof predictExperiment>>;
    follow: string | null;
  }[] = [];
  for (const p of probes) {
    const old = responses.filter((r) => r.channel === p.channel);
    const forecasts = [
      { model: 'witnessed_only', effect: old.length ? 'movement' : 'stationary' },
      { model: 'comparable', effect: 'movement' },
    ];
    const next = probes.find((q) => q.channel !== p.channel)!;
    const use = usefulExperiment(source, p.command, remaining, [
      {
        id: next.command,
        cost: 2,
        feasible: true,
        forecasts,
      },
    ]);
    const prediction = predictExperiment(domain, {
      action: p.command,
      effects: null,
      readings: forecasts.map((f) => [Number(f.effect === 'movement')]),
      response: { role: p.channel, measured: old.map((r) => ({ role: r.channel, source: r.source })) },
    });
    if (!prediction?.groups) return;
    tests.push({ probe: p, prediction, follow: typeof use === 'object' ? use.use : null });
  }
  const information = tests.filter(
    (t) =>
      t.follow &&
      t.prediction.contrast &&
      tests.every((b) => {
        if (t === b) return true;
        const relation = compareExperiments(t.prediction, b.prediction);
        return relation?.information === 'first-finer' || relation?.information === 'same';
      }),
  );
  if (!information.length) return;
  const shortest = Math.min(...probes.map((p) => p.reach));
  const minimal = probes.filter((p) => p.reach === shortest);
  const refs = [...new Set(responses.map((r) => r.source))];
  const rows = compareContinuations(source, ['informative', 'limited_extent'], available, [
    {
      history: source,
      model: 'informative',
      allowed: information.map((t) => t.probe.command),
      grounds: new Map(information.map((t) => [t.probe.command, [t.probe.channel, t.follow!, ...refs]])),
    },
    {
      history: source,
      model: 'limited_extent',
      allowed: minimal.map((p) => p.command),
      grounds: new Map(minimal.map((p) => [p.command, probes.map((x) => x.bounds)])),
    },
  ]);
  if (rows?.common.length !== 1) return;
  const selected = rows.common[0]!;
  if (!issuedConsensus(rows, source, selected)) return;
  const chosen = information.find((t) => t.probe.command === selected);
  if (!chosen) return;
  return {
    source,
    original: available[0]!,
    selected,
    viability: rows,
    refs,
    alternatives: tests,
    probe: chosen.probe,
    prediction: chosen.prediction,
    follow: chosen.follow,
  };
}
export type ReachTest = NonNullable<ReturnType<typeof compareReach>>;

export function reviewReach(
  test: ReachTest,
  source: string,
  after: string,
  command: string,
  distance: number | null,
) {
  if (
    source !== test.source ||
    command !== test.selected ||
    (distance !== null && (!Number.isSafeInteger(distance) || distance < 0))
  )
    return;
  const evaluated = judgeExperiment(test.prediction, {
    source,
    after,
    action: command,
    horizon: 1,
    effect: null,
    reading: distance === null ? null : [Number(distance > 0)],
  });
  if (!evaluated) return;
  return {
    source,
    after,
    command,
    distance,
    models: evaluated.reading,
    withinExtent: distance === null ? null : distance <= test.probe.reach,
  };
}
