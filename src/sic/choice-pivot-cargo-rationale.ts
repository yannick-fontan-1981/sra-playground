import { choiceRationale } from './choice-rationale.ts';
import { action, count, input, noun, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';
const cell = (p: readonly number[]) => site(p[0]! + 1, p[1]! + 1);
const command = (ref: string) => input(Number(ref.replace(/^ACTION/, '')));

export interface CargoChoiceFacts {
  intent: 'move' | 'attach' | 'turn' | 'drop'; known: boolean; input: string;
  at: { actor: NativePoint; cargo: NativePoint[][]; held: number; delivered: number };
  next: { actor: NativePoint; cargo: NativePoint[][]; held: number; delivered: number };
  subject: number; nextInteraction?: { intent: 'move' | 'attach' | 'turn' | 'drop'; subject: number; actor: NativePoint; cargo: NativePoint[][] };
  approach: number | null; placement?: NativePoint[]; fitsAfterTurn: boolean; turningCell: boolean;
  plan?: { length: number; method: 'shorter_sequences_first' | 'compare_placements' }; index: number; totalSteps: number;
  floor: string[]; destinations: string[][]; pivot: string[];
  approachComparison?: { plannedMoves: number; stance: NativePoint; shortestAlternative: number | null; otherInputs: string[] };
  deliveryOrder?: { firstPlacement: NativePoint[]; remainingGroups: number };
}
const cells = (points: readonly NativePoint[]) => termList(...points.map(cell));
const receivers = (points?: readonly NativePoint[]) => noun('cell', { modifier: 'receiving', plural: true,
  ...(points?.length ? { location: cells(points) } : {}) });

export function cargoChoiceRationale(facts: CargoChoiceFacts, evidence: readonly string[]) {
  const subject = facts.subject >= 0 ? facts.subject : facts.at.held;
  const group = subject >= 0 ? facts.at.cargo[subject]! : [];
  const tiles = count('tile', group.length, group.length);
  const actor = noun('piece', { modifier: 'controlled', location: cell(facts.at.actor) });
  const next = facts.nextInteraction;
  const clauses: Clause[] = [];
  if (facts.intent === 'attach') {
    clauses.push(relate('so', action('have', { subject: actor,
      object: noun('group', { modifier: 'adjacent', location: cells(group) }) }),
    action('test', { subject: command(facts.input), object: noun('attachment', { of: tiles }), tense: facts.known ? 'can' : 'may',
      purpose: action('carry', { object: noun('group'), ...(next ? { destination: { preposition: 'to' as const, term: cell(next.actor) } } : {}) }) })));
  } else if (facts.intent === 'turn') {
    clauses.push(action('occupy', { subject: actor, object: noun('cell', { modifier: 'marked', location: cell(facts.at.actor) }) }));
    clauses.push(action('move', { subject: noun('rotation', { modifier: 'clockwise' }), object: tiles, tense: 'should',
      purpose: action('occupy', { object: noun('cell', { modifier: 'free', plural: true, location: cells(facts.next.cargo[subject]!) }) }) }));
    clauses.push(facts.fitsAfterTurn ? relate('and',
      action('match', { subject: noun('orientation', { modifier: 'current' }), object: receivers(facts.placement), negative: true }),
      action('match', { subject: noun('orientation', { modifier: 'projected' }), object: receivers(facts.placement) }))
      : action('preserve', { subject: noun('rotation', { modifier: 'modeled' }), object: noun('route', { modifier: 'compatible' }) }));
  } else if (facts.intent === 'drop') {
    const receiving = receivers(facts.next.cargo[subject]);
    clauses.push(relate('so', action('occupy', { subject: tiles, object: receiving }),
      action('leave', { subject: noun('release'), object: noun('group'), location: receiving, tense: facts.known ? 'can' : 'may', manner: 'in place' })));
  } else if (next?.intent === 'turn') {
    const pivot = noun('cell', { modifier: 'marked', location: cell(next.actor) });
    clauses.push(action('reach', { subject: actor, object: pivot, tense: facts.known ? 'can' : 'may',
      purpose: action('change', { object: noun('orientation', { of: noun('tile', { modifier: 'held', plural: true }) }) }) }));
    clauses.push(action('occupy', { subject: noun('group', { modifier: 'projected' }),
      object: noun('cell', { modifier: 'free', plural: true, location: cells(next.cargo[next.subject]!) }),
      destination: { preposition: 'after', term: noun('rotation', { location: cell(next.actor) }) } }));
  } else if (next?.intent === 'drop') {
    clauses.push(action('align', { subject: noun('route', { modifier: 'modeled' }), object: noun('tile', { modifier: 'held', plural: true }),
      tense: 'can', destination: { preposition: 'with', term: receivers(next.cargo[next.subject]) } }));
    clauses.push(action('enable', { subject: noun('position', { location: cell(next.actor) }), object: noun('release', { of: noun('group') }) }));
  } else if (next?.intent === 'attach') {
    clauses.push(action('reach', { subject: actor, object: noun('position', { location: cell(next.actor) }), tense: facts.known ? 'can' : 'may',
      purpose: action('test', { object: noun('attachment', { of: noun('group', { location: cells(next.cargo[next.subject]!) }) }) }) }));
  } else clauses.push(action('preserve', { subject: noun('move', { modifier: 'modeled' }), object: noun('arrangement', { modifier: 'compatible' }) }));

  if (facts.placement?.length && (facts.intent === 'attach' || next?.intent === 'turn')) {
    clauses.push(action('occupy', { subject: noun('group', { modifier: 'planned' }), object: receivers(facts.placement),
      destination: { preposition: 'after', term: noun('placement', { modifier: 'final' }) } }));
  }
  if (facts.intent === 'move' && facts.approach !== null) clauses.push(action('require', {
    subject: noun('approach'), object: count('move', facts.approach) }));
  const comparison = facts.approachComparison;
  if (comparison) clauses.push(comparison.shortestAlternative === null
    ? action('have', { subject: noun('direction', { article: 'no', modifier: 'other' }), object: noun('route', { article: 'a' }),
      destination: { preposition: 'to', term: noun('position', { modifier: 'same', location: cell(comparison.stance) }) }, instrument: noun('arrangement', { modifier: 'current' }) })
    : relate('when', action('require', { subject: noun('route', { modifier: 'shortest' }),
      object: count('move', comparison.shortestAlternative), destination: { preposition: 'to', term: noun('position', { modifier: 'same', location: cell(comparison.stance) }) } }),
      comparison.otherInputs.map(ref => action('begin', { subject: noun('route'), destination: { preposition: 'with', term: command(ref) } }))
        .reduce<Clause | null>((joined, clause) => joined ? relate('or', joined, clause) : clause, null)!));
  if (facts.index === 0 && facts.plan?.length === facts.totalSteps) {
    if (facts.plan.method === 'shorter_sequences_first') clauses.push(
      action('compare', { subject: noun('search'), object: noun('sequence', { modifier: 'shorter', plural: true }),
        destination: { preposition: 'before', term: noun('sequence', { modifier: 'longer', plural: true }) } }),
      action('rank', { subject: noun('route', { modifier: 'complete', of: count('command', facts.plan.length) }), state: 'first',
        destination: { preposition: 'among', term: noun('sequence', { modifier: 'compared', plural: true }) } }));
    else clauses.push(action('minimize', { subject: noun('route', { modifier: 'selected' }), object: noun('count', { of: noun('command', { plural: true }) }),
      destination: { preposition: 'among', term: noun('route', { modifier: 'compared', plural: true }) } }));
    if (facts.deliveryOrder) clauses.push(action('preserve', {
      subject: noun('placement', { modifier: 'modeled', location: cells(facts.deliveryOrder.firstPlacement) }), object: noun('route'),
      destination: { preposition: 'for', term: count('group', facts.deliveryOrder.remainingGroups, undefined, 'remaining') } }));
  }
  return choiceRationale(`cargo.${facts.intent}_${facts.known ? 'measured' : 'modeled'}`, sentences(...clauses), { ...facts }, evidence);
}

