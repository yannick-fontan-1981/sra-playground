import {
  compareReturns,
  freshBelief,
  rankChoices,
  type Belief,
  type Model,
  type Scene,
} from './conditional-choice.ts';

export type Convention = { model: Model; before: string; after: string; interface: string };
// The convention means the column addressed by a selection, never the
// identity, colour or position of one compartment. A changed episode
// reopens both possibilities even when the display is identical.
export function conventionAfter(
  scene: Scene,
  index: number,
  next: Scene | undefined,
  before: string,
  after: string,
  contract: string,
) {
  if (!contract || !scene.offers[index]) return;
  const checked = compareReturns(scene, index, freshBelief(), next, before, after);
  const belief = checked.belief;
  if (!belief || belief.models.length !== 1) return;
  const model = belief.models[0]!;
  if (
    checked.verdicts[String(model)] !== 'confirmed' ||
    checked.verdicts[String(1 - model)] !== 'contradicted'
  )
    return;
  return { model, before, after, interface: contract };
}
export function selectConvention(scene: Scene, budget: number, contract: string, prior?: Convention) {
  const open = freshBelief();
  const plan = rankChoices(scene, open, 'reversible', budget);
  const base = plan.chosen;
  const valid =
    prior &&
    contract &&
    contract === prior.interface &&
    prior.before &&
    prior.after &&
    prior.before !== prior.after;
  if (!valid) return { chosen: base, base, belief: open };
  const probe: Belief = { models: [prior.model], proof: [prior.before, prior.after] };
  const priced = rankChoices(scene, probe, 'reversible', budget);
  const chosen = breakConventionTie(plan.options, base, priced.options);
  return { chosen, base, belief: open, ...(chosen !== base ? { used: [prior.before, prior.after] } : {}) };
}

type Price = { index: number; wins: number; cost: number; undos?: number };
export function breakConventionTie<T extends Price>(
  options: readonly T[],
  base: T,
  prices: readonly Price[],
) {
  const candidates = options.filter(
    (o) => o.wins === base.wins && o.cost === base.cost && (o.undos ?? 0) <= (base.undos ?? 0),
  );
  // Limit the influence of a past observation to equivalent priced options.
  const value = (i: number) => prices.find((o) => o.index === i)!;
  const better = candidates.filter((o) => {
    const x = value(o.index),
      y = value(base.index);
    return x.wins > y.wins || (x.wins === y.wins && x.cost < y.cost);
  });
  const chosen =
    better.sort(
      (a, b) => value(b.index).wins - value(a.index).wins || value(a.index).cost - value(b.index).cost,
    )[0] ?? base;
  return chosen;
}
