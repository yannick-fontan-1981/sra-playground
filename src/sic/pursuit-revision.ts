import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { adjudicate, explanationFor } from './inner-voice-refutations.ts';
import { reviewReaction } from './inner-voice-reactions.ts';
import { reviewRetreat, type RetreatTrial } from './tracked-reactions.ts';
import {
  planPursuit,
  projectPursuit,
  pursuitDirections,
  pursuitPointKey as key,
  pursuitStateKey,
  type PursuitTerrain,
  type PursuitState,
  type PursuitDirection,
} from './pursuit-forecast.ts';
type Pair = { actor: NativePoint; peer: NativePoint };
type Stamp = { source: string; after: string; input: string; epoch: number };

// Only compare the peer when the movement of the actor and the obstacle
// frame are established. The route is one forecast, not the entire trial.
export function reviewRoute(
  trial: RetreatTrial,
  at: Stamp,
  route: Pair,
  before: PursuitState | null,
  now: PursuitState | null,
  order: readonly PursuitDirection[],
) {
  const { source, after, input, epoch } = at;
  const verdict = reviewRetreat(trial, source, input, before, now);
  const f = trial.forecast;
  if (!before || !now || verdict === 'untested' || verdict === 'unknown' || key(route.actor) !== key(f.actor))
    return;
  const observed = now.peers[0]!;
  const subject = pursuitStateKey(before);
  const actual = { source, input, subject, after, value: key(observed) };
  const review = f.test
    ? reviewReaction(f.test, actual, [key(route.peer)])
    : adjudicate(
        {
          source: f.source,
          input: f.input,
          subject: pursuitStateKey(f.before),
          predictions: [
            { model: 'route', values: [key(route.peer)] },
            { model: 'conditional', values: f.conditional.map(key) },
            { model: 'independent', values: f.independent.map(key) },
          ],
        },
        actual,
      );
  if (!review) return;
  const selected = trial.comparison.selected;
  const contrast =
    trial.comparison.source === source &&
    selected.input === input &&
    selected.tests.some(
      (t) =>
        t.source === source &&
        t.input === input &&
        t.subject === subject &&
        t.contrast &&
        f.conditional.length === 1 &&
        f.independent.length === 1 &&
        t.conditional === key(f.conditional[0]!) &&
        t.independent === key(f.independent[0]!),
    );
  return {
    review,
    epoch,
    contrast,
    order: order.map((d) => [...d]),
    context: pursuitStateKey(now),
    predicted: route.peer,
    independent: f.independent,
    observed,
  };
}
export type RouteReview = NonNullable<ReturnType<typeof reviewRoute>>;

// Apply the exception to the immediate successor of the measured transition.
// Reuse the existing contact search, excluding any path changing the obstacles
// on which the retained forecast depends. Do not promote a tie.
export function revisedPursuit(
  objection: RouteReview | undefined,
  at: { source: string; epoch: number },
  state: PursuitState | null,
  terrain: PursuitTerrain,
  orders: PursuitDirection[][],
  limit: number,
) {
  if (
    !objection ||
    objection.epoch !== at.epoch ||
    objection.review.after !== at.source ||
    !state ||
    state.peers.length !== 1 ||
    objection.context !== pursuitStateKey(state) ||
    orders.length !== 1 ||
    JSON.stringify(orders[0]) !== JSON.stringify(objection.order) ||
    !Number.isSafeInteger(limit) ||
    limit < 1
  )
    return;
  const { review, contrast } = objection;
  if (review.unique !== 'conditional' || review.observed !== key(state.peers[0]!)) return;
  const graph = explanationFor(review, contrast);
  if (
    graph.explain('reply/route').status !== 'opposed' ||
    graph.explain('prefer/conditional').status !== 'supported'
  )
    return;
  const order = orders[0]!;
  const cells = { ...terrain.cells };
  for (const obstacle of state.obstacles) delete cells[key(obstacle)];
  const path = planPursuit(state, { ...terrain, cells }, order, new Set(), limit);
  if (!path) return;
  const parts: { from: Pair; input: PursuitDirection[0]; target: Pair; contact: boolean }[] = [];
  let current = state;
  for (const landing of path.path.slice(1)) {
    const dir = pursuitDirections.find(
      ([, x, y]) =>
        current.actor[0] + x * terrain.pitch === landing[0] &&
        current.actor[1] + y * terrain.pitch === landing[1],
    );
    if (!dir || !current.peers[0]) return;
    const next = projectPursuit(current, terrain, dir, order);
    if (!next || next.obstacles !== current.obstacles) return;
    const from = { actor: current.actor, peer: current.peers[0] };
    parts.push({
      from,
      input: dir[0],
      target: { actor: next.actor, peer: next.peers[0] ?? from.peer },
      contact: !next.peers.length,
    });
    current = next;
  }
  if (!parts.at(-1)?.contact) return;
  return parts;
}
