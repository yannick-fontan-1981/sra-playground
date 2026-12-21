import { session } from './live.mjs';
import { policy } from './contingent-plan.mjs';
// First derive which actions reach the open goal in every model compatible
// with an observation. A shortcut with no guarantee is unavailable.
export function continuation(hypotheses, observation, actions, goal, omit = null) {
  const run = session();
  const done = (action) => ({ ...run.receipt(), action });
  const models = hypotheses.map((h) => [h.id]),
    observed = [['probe', observation]];
  const viable =
    omit === 'V02'
      ? models
      : run.rows('V02', {
          Modèle: models,
          Observé: observed,
          Défini: hypotheses.map((h) => [h.id, 'probe']),
          Permis: hypotheses.map((h) => [h.id, 'probe', h.outcome]),
        });
  if (!viable.length) return done(null);
  const T = hypotheses
    .filter((h) => viable.some(([m]) => m === h.id))
    .flatMap((h) => actions.map((a) => [h.id, a.name, h.effects[a.name]]));
  const G = [[goal]];
  const paths = omit === 'R01' ? T.map(([m, a]) => [m, a]) : run.rows('R01', { T, G });
  const offers = actions.filter((a) => paths.some(([, p]) => p === a.name));
  if (!offers.length) return done(null);
  const possible =
    omit === 'U03'
      ? offers.map((a) => [a.name])
      : run.rows('U03', {
          Appel: offers.map((a) => [a.name]),
          Requis: offers.map((a) => [a.name, 'legal']),
          Fourni: offers.filter((a) => a.available).map((a) => [a.name, 'legal']),
        });
  if (!possible.length) return done(null);
  const choices =
    omit === 'K03'
      ? possible
      : run.rows('K03', { B: viable, T: T.filter(([, a]) => possible.some(([p]) => p === a)), G });
  return done(choices.length === 1 ? choices[0][0] : null);
}
export function investigate(hypotheses, actions, goal, budget, { omit = null, detour = 3 } = {}) {
  const answers = new Map();
  for (const { outcome } of hypotheses)
    if (!answers.has(outcome)) answers.set(outcome, continuation(hypotheses, outcome, actions, goal, omit));
  const useful = new Set([...answers.values()].map((r) => r.action)).size > 1;
  const worlds = hypotheses.map((h) => {
    const action = answers.get(h.outcome).action;
    const start = { walk: detour <= 1 ? goal : 'via1' };
    const world = { start };
    for (let i = 1; i < detour; i++) world['via' + i] = { walk: i + 1 === detour ? goal : 'via' + (i + 1) };
    for (const a of actions) if (a.available) start[a.name] = h.effects[a.name];
    if (useful && action && actions.some((a) => a.name === action && a.available)) {
      start.measure = 'observed/' + h.outcome;
      world[start.measure] = { [action]: h.effects[action] };
    }
    return world;
  });
  const direct = policy(worlds, 'start', goal, budget, { sense: false });
  const contingent = policy(worlds, 'start', goal, budget);
  const plan = direct && (!contingent || direct.cost <= contingent.cost) ? direct : contingent;
  return { answers: [...answers], direct, plan, worlds };
}
