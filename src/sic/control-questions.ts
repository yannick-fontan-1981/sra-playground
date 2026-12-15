import { pairPreparations } from './inner-voice-paired-test.ts';
import { expectationFor } from './expected-coherences.ts';

type Marked = { site: string; mark?: string };
export type ControlQuestion = NonNullable<ReturnType<typeof expectationFor>>;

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
  return expectationFor('C08', source, ...facts);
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
  const q = expectationFor(
    'C25',
    source,
    ['actif', effect.site],
    ['actif', control.site],
    ['libérable', release.site],
    ['indiceLien', link.control, link.effect],
  );
  if (q?.id === 'C25' && q.probe[1] === control.site && q.forecasts[0]?.[1] === effect.site)
    return { question: q, operation: release.operation };
}

type OccupancyChange = { site: string; before: string | null; after: string | null };
export function isolatedControl(
  control: string,
  effect: string,
  sites: readonly OccupancyChange[],
  press: boolean,
) {
  const target = sites.find((s) => s.site === control);
  if (
    !control ||
    !effect ||
    effect === control ||
    !target ||
    sites.some((s) => !s.site) ||
    new Set(sites.map((s) => s.site)).size !== sites.length ||
    (target.before === 'empty') !== press ||
    (target.after === 'empty') === press
  )
    return false;
  const reading = (side: 'before' | 'after') => ({
    witness: effect,
    settings: {
      effect,
      ...Object.fromEntries(sites.map((s) => ['site/' + s.site, s[side]])),
    },
  });
  return !!pairPreparations('read', 'site/' + control, reading('before'), reading('after'));
}

// Settle only an observed, isolated release. The second outcome stays
// possible even if every previous operation was compatible with the first.
export function measureRelease(
  trial: NonNullable<ReturnType<typeof releaseQuestion>>,
  observation: {
    before: string;
    after: string;
    sites?: readonly OccupancyChange[];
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
    (observation.sites &&
      !isolatedControl(observation.released[0]!, observation.effect, observation.sites, false)) ||
    observation.active === undefined
  )
    return;
  return q.forecasts.find((f) => f[0] === (observation.active ? 'maintien' : 'désactivation'));
}
