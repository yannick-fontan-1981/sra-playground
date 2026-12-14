import { agreements, type Advice } from './composed-questions.ts';
import {
  attachPrediction,
  qualifyPrediction,
  sealPrediction,
  type Probe,
  type Reading,
  type Ticket,
} from './inner-voice-experiment.ts';

export type Forecast = { model: string; outcome: string };
export type Question = { command: string; cost: number; forecasts: readonly Forecast[] };
export type Bounds = { models: number; experiments: number };
export type Context = Omit<Probe, 'command' | 'hypothesis' | 'expected'>;

// Compare only complete partitions of the same alternatives. Model count is
// a worst-case ambiguity bound, never a prior probability or a vote to act.
export function compareExperiments(
  context: Context,
  models: readonly string[],
  questions: readonly Question[],
  bounds: Bounds,
) {
  if (
    [bounds.models, bounds.experiments].some((x) => !Number.isSafeInteger(x) || x < 0) ||
    models.some((x) => !x) ||
    new Set(models).size !== models.length
  )
    throw Error('Invalid model space');
  const omitted = {
    models: Math.max(0, models.length - bounds.models),
    experiments: Math.max(0, questions.length - bounds.experiments),
  };
  const truncated = !!(omitted.models || omitted.experiments);
  const live = new Set(models.slice(0, bounds.models));
  const trials = questions.slice(0, bounds.experiments).flatMap((q) => {
    if (!Number.isFinite(q.cost) || q.cost < 0 || !context.available.includes(q.command)) return [];
    const chosen = q.forecasts.filter((f) => live.has(f.model));
    if (chosen.length !== live.size || !live.size || new Set(chosen.map((f) => f.model)).size !== live.size)
      return [];
    const groups = new Map<string, number>();
    const predictions = [];
    for (const f of chosen) {
      const p = sealPrediction({ ...context, command: q.command, hypothesis: f.model, expected: f.outcome });
      if (!p) return [];
      predictions.push(p);
      groups.set(f.outcome, 1 + (groups.get(f.outcome) ?? 0));
    }
    const worst = Math.max(...groups.values());
    return [{ command: q.command, cost: q.cost, worst, partitions: groups.size, predictions }];
  });
  if (new Set(trials.map((t) => t.command)).size !== trials.length) throw Error('Duplicate experiment');
  const ranked = trials.filter((t) => t.partitions > 1).sort((a, b) => a.worst - b.worst || a.cost - b.cost);
  const best = ranked[0];
  const preferred =
    best && !truncated
      ? ranked.filter((t) => t.worst === best.worst && t.cost === best.cost).map((t) => t.command)
      : [];
  return { trials, preferred, truncated, omitted };
}
export type Comparison = ReturnType<typeof compareExperiments>;
export function bindRivals(comparison: Comparison, ticket: Ticket) {
  const trial = comparison.trials.find((t) => t.command === ticket.command);
  if (!trial || comparison.truncated) return;
  const predictions = [];
  for (const p of trial.predictions) {
    const value = attachPrediction(p, ticket);
    if (!value) return;
    predictions.push(value);
  }
  return Object.freeze({ command: trial.command, predictions: Object.freeze(predictions) });
}
export function reviewRivals(bound: NonNullable<ReturnType<typeof bindRivals>>, reading: Reading) {
  const results = bound.predictions.map((b) => ({
    model: b.sealed.probe.hypothesis,
    expected: b.sealed.probe.expected,
    ...qualifyPrediction(b, reading),
  }));
  const retained = results.filter((r) => r.verdict !== 'contradicted').map((r) => r.model);
  const confirmed = results.filter((r) => r.verdict === 'confirmed').map((r) => r.model);
  return {
    results,
    retained,
    confirmed,
    unexplained: retained.length === 0,
    discriminated: confirmed.length > 0 && retained.length < results.length,
  };
}

// Histories with the same raster may need different tests. When a history
// is shared, admissible choices must be shared too, even across memory views.
export function commonChoices(
  history: string,
  views: readonly { history: string; allowed: readonly string[] }[],
) {
  const relevant = views.filter((v) => v.history === history);
  return [...new Set(relevant[0]?.allowed ?? [])].filter((c) => relevant.every((v) => v.allowed.includes(c)));
}

// A pair can raise C15 before the other models have an answer. Retain
// all common commands for callers that can rank several admissible options.
export function sharedRecommendations(history: string, views: readonly Advice[]) {
  if (!history || !views.length || views.some(v => !v.model || v.history !== history)
    || new Set(views.map(v => v.model)).size !== views.length) return [];
  if (views.length === 1) return commonChoices(history, views);
  const candidates = new Set(agreements(history, views).map(q => q.probe[1]!));
  return commonChoices(history, views).filter(command => candidates.has(command));
}

// P02 requires a recommendation from each live model for this decision.
// Possibility of a transition or agreement on its outcome is insufficient.
export function commonRecommendation(
  history: string,
  available: readonly string[],
  models: readonly string[],
  views: readonly { history: string; model: string; allowed: readonly string[] }[],
) {
  const pending = new Set(models);
  const commands = new Set(available);
  if (!history || !pending.size || pending.has('') || pending.size !== models.length ||
    views.length !== pending.size || commands.has('') || commands.size !== available.length) return;
  for (const view of views) {
    if (view.history !== history || !pending.delete(view.model) || !view.allowed.length ||
      view.allowed.some(c => !commands.has(c))) return;
  }
  // Pairwise agreement generates candidates. Admission still requires
  // every live model to recommend the same unique command.
  const shared = sharedRecommendations(history, views);
  if (shared.length !== 1) return;
  return { history, command: shared[0]!, supports: views.length,
    ...(views.length > 1 ? { rule: 'C15' as const } : {}) };
}

// A model that does not describe this site may abstain only when the caller
// explicitly allows partial coverage. Opposing predictions always veto a move.
// Validate every source model before grouping equivalent observations.
export function predictionAgreement(
  history: string,
  models: readonly string[],
  claims: readonly { model: string; basis: string; predicted: string }[],
  coverage: 'all' | 'applicable',
) {
  const pending = new Set(models);
  if (!history || !claims.length || pending.size !== models.length || pending.has('')) return;
  const byBasis = new Map<string, string>();
  for (const { model, basis, predicted } of claims) {
    if (!pending.delete(model) || !basis || !predicted) return;
    if (byBasis.has(basis) && byBasis.get(basis) !== predicted) return;
    byBasis.set(basis, predicted);
  }
  if (pending.size && coverage !== 'applicable') return;
  const voices = [...byBasis].map(([model, value]) => ({ history, model, allowed: [value] }));
  const shared = sharedRecommendations(history, voices);
  if (shared.length !== 1) return;
  return { history, predicted: shared[0]!, supports: voices.length, missing: [...pending],
    ...(voices.length > 1 ? { rule: 'C15' as const } : {}) };
}

export function selectionEffect(
  reference: string,
  proposal: string | undefined,
  issued: string,
  byArbiter: boolean,
) {
  return {
    proposed: !!proposal,
    changed: issued !== reference,
    attributable: byArbiter && issued !== reference && issued === proposal,
  };
}
