import { forecastAlternatives } from './algebra/alternatives.ts';
import { pressureOccupant } from './pressure-hypotheses.ts';
import { compareSeparation } from './discriminating-experiment.ts';
import {
  relaySingleSteps,
  relayTransitionKey,
  type RelayModel,
  type RelayState,
  type RelayStep,
} from './observed-relay-plan.ts';
import { motionOutcome, type MotionModel } from './visible-motion-experiments.ts';

type Query = {
  source: string;
  start: RelayState;
  active: number;
  roles: MotionModel[][];
  actions: readonly string[];
  remaining: number;
  goals: readonly number[];
  sites: readonly number[];
  project: (actor: number, role: MotionModel) => RelayModel;
};
type Proposal = { steps: RelayStep[]; cost: number; removed: number; size: number; gain: number };

// Before displacing an existing controller, require either progress in
// every model or one guaranteed bit of discrimination (at most half the
// roles can survive). Later probes in an open inquiry may be partial.
export function worthOpeningInquiry(p: Pick<Proposal, 'size' | 'removed' | 'gain'>) {
  return p.gain > 0 || (p.size > 1 && 2 * p.removed >= p.size);
}

// Look for a reachable test of a role. Any preparation must have exactly the
// same full pose in all of that actor's surviving models. Never combine a
// pressure test with a role test. The usual controller rechecks the prefix.
export function reachableContrast(q: Query) {
  if (!q.source || q.remaining < 1 || q.roles.length !== q.start.actors.length || q.roles.length > 8) return;
  let best: Proposal | undefined;
  const held = (s: RelayState, n: number) => (s.supports.includes(n) ? 'support' : pressureOccupant(s, n));
  const score = (s: RelayState) => q.goals.filter((n) => s.actors.includes(n)).length;
  const share = (p: Proposal) => ({ n: BigInt(p.removed), d: BigInt(p.size * p.cost) });
  const better = (p: Proposal, b: Proposal) =>
    p.gain !== b.gain
      ? p.gain > b.gain
      : compareSeparation(share(p), share(b)) > 0 ||
        (compareSeparation(share(p), share(b)) === 0 && p.cost < b.cost);
  for (const [actor, roles] of q.roles.entries()) {
    if (roles.length < 2 || roles.length > 16 || new Set(roles).size !== roles.length) continue;
    const change = Number(actor !== q.active);
    const models = roles.map((role) => q.project(actor, role));
    const todo: { s: RelayState; steps: RelayStep[] }[] = [{ s: q.start, steps: [] }];
    const seen = new Set([relayTransitionKey(q.start, actor, '')]);
    for (let i = 0; i < todo.length && i < 36; i++) {
      const { s, steps } = todo[i]!;
      const cost = change + steps.length + 1;
      if (cost > q.remaining || steps.length >= 5) break;
      const moves = models.map((m) => relaySingleSteps(m, s).filter((t) => t.actor === actor));
      for (const input of q.actions) {
        const options = moves.map((xs) => xs.find((t) => t.action === input));
        const step = options.find((t) => t !== undefined);
        if (
          !step ||
          options.some(
            (t) => t && (t.projected.length || q.sites.some((n) => held(t.after, n) !== held(s, n))),
          )
        )
          continue;
        const futures = options.map((t) => t?.after ?? s);
        if (futures.some((f) => q.goals.some((n) => s.actors.includes(n) && !f.actors.includes(n)))) continue;
        const outcomes = futures.map((f) => motionOutcome(f, actor));
        const keys = new Set(futures.map((f) => relayTransitionKey(f, actor, '')));
        if (keys.size === 1) {
          const key = relayTransitionKey(step.after, actor, '');
          if (!seen.has(key) && score(step.after) === score(s)) {
            seen.add(key);
            todo.push({ s: step.after, steps: [...steps, step] });
          }
          continue;
        }
        if (new Set(outcomes).size < 2) continue;
        const set = forecastAlternatives(
          { source: q.source, subject: 'actor/' + actor, input },
          roles,
          (name) => outcomes[roles.indexOf(name as MotionModel)]!,
        );
        if (!set?.contrast) continue;
        const offer = {
          steps: [...steps, step],
          cost,
          removed: roles.length - set.worstRemaining,
          size: roles.length,
          gain: Math.min(...futures.map(score)) - score(q.start),
        };
        if (!best || better(offer, best)) best = offer;
      }
    }
  }
  return best;
}
