import { expectedCoherences, firstExpectation } from './expected-coherences.ts';

type Marked = { site: string; mark?: string };
export type ControlQuestion = NonNullable<ReturnType<typeof firstExpectation>>;

// Roles are potential roles. Nothing here says what pressing will do.
export function dependencyQuestion(source: string, control: Marked, variable: Marked) {
  if (!control.mark || !variable.mark) return;
  const facts = [
    ['commande', control.site],
    ['variable', variable.site],
    ['marque', control.site, control.mark],
    ['marque', variable.site, variable.mark],
  ];
  // The same two marks also suggest C01. Both readings may coexist.
  for (const q of expectedCoherences(
    source,
    facts.map((terms) => ({ source, terms })),
  ))
    if (q.id === 'C08') return q;
}

type ActiveSite = { site: string; active: boolean };
type Link = { source: string; control: string; effect: string };

export function releaseQuestion(
  source: string,
  control: ActiveSite,
  effect: ActiveSite,
  link: Link | undefined,
  release: { source: string; site: string; operation: string } | undefined,
) {
  if (
    !control.active ||
    !effect.active ||
    !link ||
    link.source !== source ||
    !release?.operation ||
    release.source !== source
  )
    return;
  const q = firstExpectation(
    source,
    ['actif', effect.site],
    ['actif', control.site],
    ['libérable', release.site],
    ['indiceLien', link.control, link.effect],
  );
  if (q?.id === 'C25' && q.probe[1] === control.site && q.forecasts[0]?.[1] === effect.site)
    return { question: q, operation: release.operation };
}

// Settle only an observed, isolated release. The second outcome stays
// possible even if every previous operation was compatible with the first.
export function measureRelease(
  trial: NonNullable<ReturnType<typeof releaseQuestion>>,
  observation: {
    before: string;
    after: string;
    released: readonly string[];
    activated: readonly string[];
    effect: string;
    active: boolean | undefined;
  },
) {
  const { question: q } = trial;
  if (
    !observation.after ||
    observation.before !== q.source ||
    observation.after === q.source ||
    observation.released.length !== 1 ||
    observation.released[0] !== q.probe[1] ||
    observation.activated.length ||
    observation.effect !== q.forecasts[0]?.[1] ||
    observation.active === undefined
  )
    return;
  return q.forecasts.find((f) => f[0] === (observation.active ? 'maintien' : 'désactivation'));
}
