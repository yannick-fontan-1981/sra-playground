import { expectedCoherences, expectationFor } from './expected-coherences.ts';
import type { ControlQuestion, releaseQuestion } from './control-questions.ts';
import { valueInformation } from './inner-voice-information.ts';

type Trial = NonNullable<ReturnType<typeof releaseQuestion>>;
// One source, one effect. A different holder is not evidence for
// uninterrupted coverage. That inference requires its own observations.
export type SupportStep = {
  action: string;
  uses: readonly string[];
  held: readonly { site: string; by: string | null }[];
};
export type SupportRoute = {
  source: string;
  effect: string;
  initial: SupportStep['held'];
  steps: readonly SupportStep[];
};
function holders(held: SupportStep['held']) {
  if (held.some((x) => !x.site || !x.by)) return;
  const map = new Map(held.map((x) => [x.site, x.by]));
  return map.size === held.length ? map : undefined;
}

// Protect the prefix through the last use, including the transition
// leaving the relevant site. A correct endpoint cannot hide a gap.
export function supportWindow(route: SupportRoute) {
  const { source, effect, initial, steps } = route;
  const current = holders(initial);
  if (
    !source ||
    !effect ||
    !current?.size ||
    current.has(effect) ||
    !steps.length ||
    steps.some((s) => !s.action || s.uses.some((u) => !u))
  )
    return;
  const uses = steps.flatMap((s, i) => (s.uses.includes(effect) ? [i + 1] : []));
  const through = uses.at(-1) ?? 0;
  for (let i = 0; i < through; i++) {
    const observed = holders(steps[i]!.held);
    const missing = initial.filter((x) => !observed || observed.get(x.site) !== x.by).map((x) => x.site);
    if (missing.length) return { uses, through, firstGap: i + 1, missing };
  }
  return { uses, through, firstGap: null, missing: [] };
}

// Rederive each question from its evidence at the same observation.
function checked(q: ControlQuestion, source: string, id: 'C08' | 'C25') {
  if (
    q.source !== source ||
    q.id !== id ||
    q.status !== 'possible' ||
    q.evidence.some((e) => e.source !== source)
  )
    return;
  const m = expectedCoherences(source, q.evidence, id).next().value;
  if (
    !m ||
    m.evidence.length !== q.evidence.length ||
    JSON.stringify(m.probe) !== JSON.stringify(q.probe) ||
    JSON.stringify(m.forecasts) !== JSON.stringify(q.forecasts)
  )
    return;
  return m;
}

export function verifiedDependency(d: ControlQuestion, at: string, control: string, effect: string) {
  const link = checked(d, at, 'C08');
  return !!link && link.probe[1] === control && link.forecasts[0]?.[1] === effect;
}
export function releaseOutcomes(at: string, dependency: ControlQuestion, trial: Trial) {
  const link = checked(dependency, at, 'C08'),
    question = checked(trial.question, at, 'C25');
  if (!link || !question || !trial.operation) return;
  const control = link.probe[1]!,
    effect = link.forecasts[0]![1]!;
  if (question.probe[1] !== control || question.forecasts.some((f) => f[1] !== effect)) return;
  const outcomes = question.forecasts.map((f) => f[0]!);
  if (!outcomes.includes('maintien') || !outcomes.includes('désactivation') || outcomes.length !== 2) return;
  const input = trial.operation;
  const hypotheses = outcomes.map((outcome) => ({
    model: outcome === 'maintien' ? 'persistent' : 'dependent',
    outcome,
  }));
  return { at, control, effect, input, hypotheses };
}

export function releaseAlternatives(at: string, dependency: ControlQuestion, trial: Trial) {
  const outcomes = releaseOutcomes(at, dependency, trial);
  if (!outcomes) return;
  const { input, hypotheses } = outcomes;
  const test = expectationFor(
    'C13',
    at,
    ['disponible', input],
    ...hypotheses.map((h) => ['prévoit', h.model, input, h.outcome]),
  );
  if (!test) return;
  return { ...outcomes, test };
}

export type SupportComparison = {
  route: SupportRoute;
  dependencies: readonly ControlQuestion[];
  release: Trial;
  // Selection and preparation, ending with the intervention.
  probe: readonly string[];
  origins: readonly string[];
};

export function compareSupport(input: SupportComparison, withdraw?: string) {
  const { route, dependencies, release, origins, probe } = input;
  const { source, effect, initial, steps } = route;
  if (
    !origins.includes(source) ||
    origins.some((r) => !r || r === withdraw) ||
    !probe.length ||
    probe.some((x) => !x) ||
    probe.at(-1) !== release.operation ||
    dependencies.length !== initial.length
  )
    return;
  const links = dependencies.map((d) => checked(d, source, 'C08'));
  if (
    initial.some(
      (x) => links.filter((l) => l?.probe[1] === x.site && l.forecasts[0]?.[1] === effect).length !== 1,
    )
  )
    return;
  const target = dependencies.find((d) => d.probe[1] === release.question.probe[1]);
  const choice = target && releaseAlternatives(source, target, release);
  const window = supportWindow(route);
  if (!choice || choice.effect !== effect || !window) return;
  if (window.firstGap !== null) return { choice, window, reason: 'uncovered' as const };
  const worlds = choice.hypotheses.length;
  // Grant the test perfect completion at the very instant it ends. Its
  // cost is a lower bound. A cheaper bound alone cannot endorse the test.
  const value = valueInformation(
    worlds,
    { wins: worlds, cost: steps.length * worlds },
    { wins: worlds, cost: probe.length * worlds },
  );
  if (value.decision !== 'common') return { choice, window, reason: 'lower-bound' as const };
  return {
    choice,
    window,
    reason: 'preserved' as const,
    value,
    projection: {
      assumptions: initial.map((t) => t.site),
      actions: steps.map((t) => t.action),
      probe: [...probe],
      origins: [...new Set(origins)],
    },
  };
}
