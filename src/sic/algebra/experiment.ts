import { canonical, immutableJson } from '../../logos-engine/canonical.ts';
import { predictExperiment, type ExperimentProjection } from '../inner-voice-experiment-comparison.ts';
import { predict, type Condition } from './conditions.ts';
import type { Fields, Scalar } from './terms.ts';
import { compareHistories } from '../inner-voice-histories.ts';
import { valueInformation } from '../inner-voice-information.ts';
import { adjudicate } from '../inner-voice-refutations.ts';

type Score = { wins: number; cost: number };
type Question = {
  source: string;
  goal: string;
  models: readonly number[];
  available: readonly string[];
  remaining: number;
  common: Score; // best script independent of the reading, same horizon
};
type Offer = Score & { projection?: ExperimentProjection };
// The reader supplies the same measurement for a forecast and a real return.
// An unknown tuple cannot be discarded to manufacture a disagreement.
export function projectConditions(
  domain: Pick<Question, 'source' | 'goal' | 'available'>,
  models: readonly Condition[], action: string, before: Fields,
  measure: (outcome: Scalar) => number,
) {
  const vote = predict(models, before);
  if (vote.status !== 'different') return;
  const rows: number[][] = [];
  for (const answer of vote.answers) {
    if (answer.outcome === undefined) return;
    rows.push([measure(answer.outcome)]);
  }
  return predictExperiment({ ...domain, horizon: 1, models: models.map((_, i) => i) },
    { action, effects: rows, readings: rows });
}

export type Experiment = {
  source: string;
  subject: string;
  input: string;
  predictions: readonly { model: string; values: readonly string[] }[];
  value: ReturnType<typeof valueInformation>;
};

// A single immediate reading must settle the decision. Costs are summed over
// the same worlds by the reader, which also establishes feasibility per world.
export function chooseExperiment(q: Question, offers: readonly Offer[]): Experiment | undefined {
  const { source, goal, models, remaining, available } = q;
  const size = models.length;
  if (!source || !goal || !Number.isSafeInteger(remaining) || remaining < 1 ||
      size < 2 || new Set(models).size !== size || new Set(available).size !== available.length ||
      q.common.cost > remaining * size) return;
  let best: Experiment | undefined;
  for (const { projection: p, wins, cost } of offers) {
    if (!p?.contrast || p.horizon !== 1 || p.source !== source || p.goal !== goal ||
        !available.includes(p.action) || p.models.length !== size ||
        p.models.some((m, i) => m !== models[i]) || !p.readings || !p.effects ||
        wins !== size || cost < size || cost > remaining * size) continue;
    const value = valueInformation(size, q.common, { wins, cost });
    if (value.decision !== 'invest' || (best && cost >= best.value.conditional.cost)) continue;
    const readings = p.readings.map(row => canonical(row));
    const partition = compareHistories(readings, reading => reading);
    if (readings.length !== size || partition.groups.size !== size) continue;
    best = immutableJson({
      source, subject: goal, input: p.action, value,
      predictions: models.map((m, i) => ({ model: String(m), values: [readings[i]!] })),
    });
  }
  return best;
}

export function reviewExperiment(plan: Experiment, actual: {
  source: string; subject: string; input: string; after: string; reading: readonly number[] | null;
}) {
  const { reading, ...receipt } = actual;
  const value = reading?.length && reading.every(Number.isFinite) ? canonical(reading) : null;
  return adjudicate(plan, { ...receipt, value });
}
