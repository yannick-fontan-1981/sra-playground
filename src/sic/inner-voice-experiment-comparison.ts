import { expectationFor } from './expected-coherences.ts';
import { assessHypothesisPartition } from './discriminating-experiment.ts';

export type PredictionContrast = {
  rule: 'C13';
  action: string;
  pivot: number;
  models: [number, number];
  outcomes: [number, number];
};
type Vector = readonly number[];
type Domain = {
  source: string;
  goal: string;
  horizon: number;
  models: readonly number[];
  available: readonly string[];
};
type Response = {
  role: string;
  // Several incompatible measured roles suspend the forecast. No previous
  // measurement leaves the role open to a first experiment.
  measured: readonly { role: string; source: string }[];
};
type Forecast = {
  action: string;
  effects: readonly Vector[] | null;
  readings: readonly Vector[] | null;
  response?: Response;
};

function complete(rows: readonly Vector[] | null, size: number): rows is readonly Vector[] {
  if (!rows || rows.length !== size || !rows[0]?.length) return false;
  for (const row of rows) {
    if (!row || row.length !== rows[0].length) return false;
    for (const v of row) if (!Number.isFinite(v)) return false;
  }
  return true;
}
function copy(rows: readonly Vector[] | null, size: number) {
  return complete(rows, size) ? rows.map((r) => [...r]) : null;
}
const same = (a: Vector, b: Vector) => a.length === b.length && a.every((v, i) => v === b[i]);

// P20. The state projection describes the obligations at a fixed horizon.
// The witness can be a transient effect. The information is the partition
// of models by that witness, independently of the names of its values.
export function predictExperiment(domain: Domain, offer: Forecast) {
  const { source, goal, horizon, models, available } = domain;
  const { action, response } = offer;
  if (
    !source ||
    !goal ||
    !Number.isSafeInteger(horizon) ||
    horizon < 1 ||
    !action ||
    available.filter((a) => a === action).length !== 1 ||
    !models.length ||
    ![...models].every(Number.isSafeInteger) ||
    new Set(models).size !== models.length
  )
    return;
  const measured = response?.measured ?? [];
  const access = !response
    ? 'specified'
    : !response.role || measured.some((m) => !m.source || m.role !== response.role)
      ? 'conflict'
      : measured.length
        ? 'measured'
        : 'hypothetical';
  const rows = access === 'conflict' ? null : copy(offer.readings, models.length);
  const effects =
    access === 'conflict' || access === 'hypothetical' ? null : copy(offer.effects, models.length);
  const base = {
    source,
    goal,
    horizon,
    action,
    models: [...models],
    effects,
    readings: rows,
    access,
    evidence: [...new Set(measured.map((m) => m.source).filter(Boolean))],
  };
  // These plans can survive a native checkpoint. Do not store an explicit
  // undefined when the command has no distinguishing witness.
  const unresolved: typeof base & { contrast?: PredictionContrast; groups: null; remaining: null } = {
    ...base,
    groups: null,
    remaining: null,
  };
  if (!rows) return unresolved;
  const groups = new Map<string, number[]>();
  for (const [i, row] of rows.entries()) {
    const id = JSON.stringify(row);
    const current = groups.get(id);
    if (current) current.push(models[i]!);
    else groups.set(id, [models[i]!]);
  }
  let contrast: PredictionContrast | undefined;
  if (groups.size > 1) {
    const first = rows[0]!;
    const pivot = first.findIndex((v, i) => rows.some((r) => r[i] !== v));
    const other = rows.findIndex((r) => r[pivot] !== first[pivot]);
    const pair: [number, number] = [models[0]!, models[other]!];
    const outcomes: [number, number] = [first[pivot]!, rows[other]![pivot]!];
    if (
      !expectationFor(
        'C13',
        source,
        ['disponible', action],
        ...pair.map((m, i) => ['prévoit', String(m), action, String(outcomes[i])]),
      )
    )
      return unresolved;
    contrast = { rule: 'C13', action, pivot, models: pair, outcomes };
  }
  const partition = [...groups.values()];
  const remaining = assessHypothesisPartition(partition.map((g) => g.length))!.remaining;
  return { ...base, ...(contrast ? { contrast } : {}), groups: partition, remaining };
}
export type ExperimentProjection = NonNullable<ReturnType<typeof predictExperiment>>;

// A refines B when learning A determines B in every remaining model.
// Two equally balanced partitions can cross, so sizes alone do not suffice.
function refines(a: number[][], b: number[][]) {
  const index = new Map<number, number>();
  for (const [i, group] of b.entries()) for (const model of group) index.set(model, i);
  return a.every((group) => group.every((model) => index.get(model) === index.get(group[0]!)));
}
export function compareExperiments(a: ExperimentProjection, b: ExperimentProjection) {
  if (
    a.source !== b.source ||
    a.goal !== b.goal ||
    a.horizon !== b.horizon ||
    a.models.length !== b.models.length ||
    a.action === b.action
  )
    return;
  const index = new Map(b.models.map((m, i) => [m, i]));
  if (a.models.some((m) => !index.has(m))) return;
  const effect =
    a.effects && b.effects && a.effects[0]!.length === b.effects[0]!.length
      ? a.models.every((m, i) => same(a.effects![i]!, b.effects![index.get(m)!]!))
        ? 'same'
        : 'different'
      : 'unknown';
  const x = a.groups,
    y = b.groups;
  const information =
    !x || !y
      ? 'unknown'
      : refines(x, y)
        ? refines(y, x)
          ? 'same'
          : 'first-finer'
        : refines(y, x)
          ? 'second-finer'
          : 'crossed';
  return { first: a.action, second: b.action, effect, information } as const;
}

// Never infer the observed effect from the forecast. A failed binding or
// missing measurement is not a counterexample to any model.
export function judgeExperiment(
  plan: ExperimentProjection,
  actual: {
    source: string;
    after: string;
    action: string;
    horizon: number;
    effect: Vector | null;
    reading: Vector | null;
  },
) {
  if (
    !actual.after ||
    plan.source === actual.after ||
    actual.source !== plan.source ||
    plan.action !== actual.action ||
    actual.horizon !== plan.horizon
  )
    return;
  function matching(rows: readonly Vector[] | null, value: Vector | null) {
    if (!rows || !value || rows[0]!.length !== value.length || ![...value].every(Number.isFinite))
      return null;
    return plan.models.filter((_, i) => same(rows[i]!, value));
  }
  const effect = matching(plan.effects, actual.effect);
  const reading = plan.groups ? matching(plan.readings, actual.reading) : null;
  const joint = effect && reading ? reading.filter((m) => effect.includes(m)) : null;
  return {
    effect,
    reading,
    joint,
    contradiction: effect?.length === 0 || reading?.length === 0 || joint?.length === 0,
  };
}
