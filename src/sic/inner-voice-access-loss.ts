import { accessConditions } from './inner-voice-access-conditions.ts';
import { releaseQuestion, type ControlQuestion } from './control-questions.ts';
import { releaseAlternatives, releaseOutcomes } from './inner-voice-release.ts';

export type AccessModel = { source: string; goal: string; links: ReadonlyMap<string, readonly string[]> };
type Release = {
  source: string;
  dependency: ControlQuestion;
  control: string;
  effect: string;
  held: boolean;
  live: boolean;
  // A concrete route within the model, ending at the freeing operation.
  steps: readonly string[];
  from: string;
  after: string;
  // Evidence for the exact projected configuration, if already observed.
  observed?: { before: string; source: string; active: boolean };
};

// P15. Explore the same directed graph with and without one effect.
// Other ways across are retained. No path in either search does not
// establish a requirement.
export function accessRisk(model: AccessModel, from: string, via: string) {
  const { links, goal } = model;
  if (!model.source || !goal || !from || !via || !links.has(from) || !links.has(via) || !links.has(goal))
    return;
  const index = new Map([...links.keys()].map((k, i) => [k, i]));
  for (const [key, next] of links) if (!key || next.some((k) => !index.has(k))) return;
  const effect = index.get(via)!,
    target = index.get(goal)!;
  const reach = accessConditions(
    [target],
    (enabled) => {
      const queue = [from],
        reached = new Set<number>(),
        frontier = new Set<number>();
      for (const loc of queue) {
        const i = index.get(loc)!;
        if (reached.has(i)) continue;
        if (i === effect && !enabled.has(i)) {
          frontier.add(i);
          continue;
        }
        reached.add(i);
        for (const next of links.get(loc)!) if (!reached.has(index.get(next)!)) queue.push(next);
      }
      return { reached, frontier };
    },
    { effects: 1, nodes: 2 },
  );
  if (reach.status === 'connected') return 'bypass';
  if (reach.status !== 'examined') return;
  if (
    reach.plans.some(
      (p) => p.effects.length === 1 && p.effects[0] === effect && p.without[0]?.missing.includes(target),
    )
  )
    return 'needed';
  return 'unreachable';
}

export function considerLoss(input: Release, model: AccessModel) {
  const { source, dependency, control, effect, steps, from, after, held, live, observed } = input;
  if (
    source !== model.source ||
    !steps.length ||
    steps.some((s) => !s) ||
    !from ||
    !after ||
    !model.links.has(from) ||
    !model.links.has(after)
  )
    return;
  const operation = JSON.stringify(steps);
  const trial = releaseQuestion(
    source,
    { site: control, active: held },
    { site: effect, active: live },
    { source: dependency.source, control: dependency.probe[1]!, effect: dependency.forecasts[0]?.[1] ?? '' },
    { source, site: control, operation },
  );
  const contrast = trial && !observed ? releaseAlternatives(source, dependency, trial) : undefined;
  const alternatives = trial && observed ? releaseOutcomes(source, dependency, trial) : contrast;
  if (!alternatives || !trial || alternatives.effect !== effect || alternatives.control !== control) return;
  if (
    observed &&
    (!observed.before ||
      !observed.source ||
      observed.before === observed.source ||
      observed.before === source)
  )
    return;
  const risk = accessRisk(model, from === effect ? from : after, effect);
  if (!risk) return;
  const cases = alternatives.hypotheses.map((h) => ({
    ...h,
    compatible: !observed || observed.active === (h.outcome === 'maintien'),
    losesAccess: risk === 'needed' && h.outcome === 'désactivation',
  }));
  const preserve = cases.some((c) => c.compatible && c.losesAccess);
  return {
    source,
    from,
    after,
    steps: [...steps],
    control,
    effect,
    goal: model.goal,
    risk,
    cases,
    preserve,
    ...(observed ? { observed } : {}),
    dependency,
    release: trial.question,
    ...(contrast ? { contrast: contrast.test } : {}),
  };
}
