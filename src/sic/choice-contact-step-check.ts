import type { ContactDecisionPremise } from './contact-frontier.ts';
import type { Project, Step } from './contact-frontier-search.ts';
import type { RelayStep } from './relay-transport-plan.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, check, count, noun, relate, sentences, site, type Clause } from './reasoning-english.ts';

type Facts = {
  step: Step & Partial<RelayStep>; width: number; priorContact: string | null;
  purpose: Project['purpose']; transform: string | null; premise: ContactDecisionPremise | null;
};
const cellId = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;

// These are tests of the current leg of a prepared route. A first contact
// experiment has no established interaction to reuse. In particular, never
// read the projected displacement of the next leg as a result of this one.
export function preparedContactCheck(facts: Facts, evidence: readonly string[]): Clause | undefined {
  const { step, width, purpose, premise, priorContact, transform } = facts;
  if (!priorContact || !evidence.includes(priorContact) || !['reach_goal', 'test_support', 'test_passenger'].includes(purpose)
    || !cellId(width) || !width || step.boundary) return;
  const { from, to, op, placed, role, passenger, peerFrom, peerTo } = step;
  const command = commandTerm(op);
  if (!command || !cellId(from) || !cellId(to)) return;
  const cell = (n: number) => site(n % width + 1, Math.floor(n / width) + 1);
  const adjacent = (a: number, b: number) => Math.abs(a % width - b % width)
    + Math.abs(Math.floor(a / width) - Math.floor(b / width)) === 1;
  const actor = noun('piece', { modifier: 'controlled' });
  const relay = peerFrom !== undefined || peerTo !== undefined;
  if (relay) {
    if (purpose !== 'reach_goal' || premise || !cellId(peerFrom) || !cellId(peerTo) || passenger) return;
    if (step.select) {
      if (!/^ACTION6:\d+,\d+$/.test(op) || role || placed !== undefined
        || peerFrom !== to || peerTo !== from || from === to) return;
      return check(relate('while', action('move', { subject: noun('selection'), origin: cell(from),
        destination: { preposition: 'to', term: cell(to) } }),
      action('stay', { subject: count('piece', 2, 2), manner: 'in place' })));
    }
    if (peerFrom !== peerTo || peerFrom === from || peerFrom === to || peerFrom === placed) return;
  } else if (step.select || !premise?.refusalExcluded || premise.actor !== from) return;
  if (passenger) {
    if (!role || !/^ACTION[1-5]$/.test(op) || op !== transform || from !== to || !cellId(passenger.source) || !cellId(placed)
      || new Set([from, passenger.source, placed]).size !== 3 || !premise?.destinationFree
      || premise.object !== passenger.source || premise.objectDestination !== placed || premise.oppositeStance) return;
    return check(relate('while', action('move', { subject: command, object: noun('object', { location: cell(passenger.source) }),
      destination: { preposition: 'to', term: cell(placed) } }), action('stay', { subject: actor, location: cell(from) })));
  }
  if (op === transform || !/^ACTION[1-4]$/.test(op) || !adjacent(from, to)) return;
  if (!role) {
    if (placed !== undefined || premise && (premise.object !== null || premise.objectDestination !== null || premise.oppositeStance)) return;
    const walk = action('move', { subject: command, object: actor, origin: cell(from),
      destination: { preposition: 'to', term: cell(to) } });
    return check(relate('and', walk, action('move', { subject: noun('piece', { article: 'no', modifier: 'other' }) })));
  }
  if (!cellId(placed) || placed - to !== to - from || !adjacent(to, placed)
    || premise && (!premise.oppositeStance || !premise.destinationFree || premise.object !== to
      || premise.objectDestination !== placed)) return;
  const push = check(relate('and', action('move', { subject: command, object: noun('object', { location: cell(to) }),
    destination: { preposition: 'to', term: cell(placed) } }), action('reach', { subject: actor, object: cell(to) })));
  return cellId(peerFrom) ? sentences(push, check(action('stay', {
    subject: noun('piece', { location: cell(peerFrom) }), manner: 'in place' }))) : push;
}
