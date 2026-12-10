import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, reference, relate, sentences, site, type Clause } from './reasoning-english.ts';

type Frame = { box: NativeBox; point: NativePoint; color: number; area: number };
type Crossing = { pair: { key: string; frames: readonly Frame[] }; from: Frame; to: Frame };
type PassageStep = { point: NativePoint; crossing?: Crossing };
export interface PairedPassageChoiceFacts {
  kind: 'switch' | 'cross' | 'approach' | 'exit'; confirmedPair: boolean; neutral: boolean;
  completeCoverage: boolean; switching: boolean; remainingVisits: number; routeLength: number;
  switchDistances: readonly number[]; rejected: readonly string[]; route: readonly PassageStep[];
  pairs: unknown; markings: unknown;
  actor: { point: NativePoint; color: number; side: number }; goal: Frame;
  switch?: { point: NativePoint; badge: NativeBox; color: number };
}
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const opening = (frame: Frame) => noun('opening', { location: at(frame.point) });
const moving = (facts: PairedPassageChoiceFacts) => noun('square', { modifier: 'moving', ink: facts.actor.color, location: at(facts.actor.point) });
const exit = (facts: PairedPassageChoiceFacts) => noun('exit', { modifier: 'marked', ink: facts.goal.color, location: at(facts.goal.point) });

function pairing(facts: PairedPassageChoiceFacts, crossing: Crossing): Clause {
  const openings = pair(opening(crossing.from), opening(crossing.to));
  return facts.neutral
    ? sentences(action('share', { subject: openings, object: noun('pattern', { modifier: 'internal' }) }),
      action('appear', { subject: noun('pattern', { modifier: 'shared' }),
        destination: { preposition: 'on', term: noun('indicator', { of: noun('passage'), plural: true }) } }))
    : sentences(action('share', { subject: openings, object: pair(noun('border', { ink: crossing.from.color }), noun('size', { modifier: 'same' })) }),
      action('match', { subject: noun('color', { of: noun('mark', { modifier: 'internal', plural: true }) }),
        object: noun('color', { of: moving(facts) }) }));
}

/** Captured from the selected route, current pairing and measured visit memory.
 * The first crossing and the complete coverage route have different horizons. */
export function pairedPassageChoice(facts: PairedPassageChoiceFacts, evidence: readonly string[]) {
  const step = facts.route[0];
  if (!step) return undefined;
  const nextCrossing = facts.route.findIndex(item => !!item.crossing);
  const crossing = nextCrossing < 0 ? undefined : facts.route[nextCrossing]!.crossing;
  const why: Clause[] = [];
  const square = moving(facts);
  if (facts.switching && facts.switch) {
    const tile = noun('tile', { modifier: 'marked', location: at(facts.switch.point) });
    why.push(action('find', { subject: noun('search'), object: noun('route', { modifier: 'complete' }), negative: true, tense: 'past',
      destination: { preposition: 'through', term: noun('pairing', { modifier: 'current' }) } }),
    action('match', { subject: noun('border', { of: tile, ink: facts.switch.color }),
      object: noun('color', { of: noun('bar', { location: at([facts.switch.badge[0], facts.switch.badge[1]]) }) }) }),
    action('require', { subject: noun('approach', { of: tile }), object: count('move', facts.routeLength) }),
    action('minimize', { subject: tile, object: noun('distance'), destination: { preposition: 'among', term: count('site', facts.switchDistances.length, undefined, 'untested') } }),
    check(action('change', { subject: noun('contact', { location: at(facts.switch.point) }), object: noun('pairing', { modifier: 'current' }) })));
  } else if (!facts.remainingVisits) {
    why.push(action('confirm', { subject: noun('return', { modifier: 'earlier', plural: true }), object: noun('visit', { modifier: 'required', plural: true }), tense: 'past' }),
      action('require', { subject: noun('route', { modifier: 'shortest' }), object: count('move', facts.routeLength),
        purpose: action('reach', { object: exit(facts) }) }),
      action('preserve', { subject: noun('route', { modifier: 'selected' }), object: noun('connection', { modifier: 'current', plural: true }) }));
  }
  if (step.crossing) {
    const link = step.crossing;
    why.push(facts.confirmedPair
      ? action('confirm', { subject: noun('crossing', { modifier: 'earlier' }), object: pair(opening(link.from), opening(link.to)), tense: 'past' })
      : pairing(facts, link));
    why.push(facts.confirmedPair
      ? action('use', { subject: noun('route'), object: noun('transfer', { modifier: 'verified' }), purpose: action('reach', {
        object: facts.switching && facts.switch ? noun('tile', { modifier: 'marked', location: at(facts.switch.point) }) : noun('route', { modifier: 'remaining' }) }) })
      : check(action('transfer', { subject: noun('entry', { location: at(link.from.point) }), object: square,
        destination: { preposition: 'beyond', term: opening(link.to) } })));
  } else if (crossing) {
    why.push(action('give', { subject: noun('floor', { modifier: 'visible' }), object: noun('access'),
      destination: { preposition: 'to', term: opening(crossing.from) } }),
      action('require', { subject: noun('crossing', { modifier: 'next', location: at(crossing.from.point) }), object: count('move', nextCrossing + 1) }),
      pairing(facts, crossing), action('suggest', { subject: noun('appearance', { modifier: 'matching' }),
        object: noun('connection', { article: 'a' }), destination: { preposition: 'between', term: noun('opening', { plural: true }) } }));
  }
  if (facts.remainingVisits && !facts.switching) {
    why.push(action('remain', { subject: count('visit', facts.remainingVisits, undefined, 'unverified') }));
    const objective = facts.completeCoverage
      ? relate('and', action('cover', { object: noun('visit', { modifier: 'remaining', plural: true }) }), action('reach', { object: exit(facts) }))
      : action('reach', { object: noun('passage', { modifier: 'unverified' }) });
    why.push(action('require', { subject: noun('route', { modifier: 'shortest', of: noun('plan', { modifier: facts.completeCoverage ? 'complete' : 'next' }) }),
      object: count('move', facts.routeLength), purpose: objective }));
  }
  if (facts.rejected.length) why.push(action('exclude', { subject: noun('route', { modifier: 'selected' }), object: count('step', facts.rejected.length, undefined, 'contradicted') }));
  const terminal = same(step.point, facts.goal.point);
  const expected: Clause[] = [check(terminal
    ? action('occupy', { subject: square, object: exit(facts), destination: { preposition: 'during', term: noun('animation') } })
    : step.crossing
      ? action('reach', { subject: square, object: at(step.point), destination: { preposition: 'beyond', term: opening(step.crossing.to) } })
      : action('advance', { subject: square, manner: 'one cell', destination: { preposition: 'to', term: at(step.point) } }))];
  if (facts.switch && same(step.point, facts.switch.point)) expected.push(
    action('compare', { object: noun('mark', { of: noun('opening', { plural: true }), plural: true }), purpose: action('identify', { object: noun('pairing', { modifier: 'new' }) }) }),
    check(action('remain', { subject: noun('mark', { of: noun('visit', { modifier: 'confirmed', plural: true }), plural: true }), state: 'visible' })));
  else if (step.crossing) expected.push(check(facts.completeCoverage && facts.confirmedPair
    ? action('remain', { subject: noun('indicator', { of: noun('passage'), plural: true }), state: 'unchanged' })
    : action('change', { subject: noun('indicator', { of: noun('passage'), plural: true }) })));
  if (terminal) expected.push(check(action('advance', { subject: noun('game'), object: noun('level') })));
  return choiceRationale('paired-passage.visit-coverage-and-pairing-evidence.v2', sentences(...why), { ...facts }, evidence, {
    goal: facts.switching ? check(action('change', { object: noun('pairing') })) : action('reach', { subject: square, object: exit(facts) }),
    expected: sentences(...expected),
  });
}

/** The stable board and the winning animation are deliberately separate facts.
 * A shared return compositor must opt in to this schema; official progress alone
 * is never promoted to a measured physical arrival. */
export interface PassageReturnFacts extends Readonly<Record<string, unknown>> {
  schema: 'sic.paired-passage-return.v1'; beforeRef: string; afterRef: string;
  start: NativePoint; landing: NativePoint; actorInk: number; exit: NativePoint;
  crossing: { from: NativePoint; to: NativePoint } | null;
  stableBoard: boolean; landed: boolean | null; indicatorsConfirmed: boolean | null;
  indicatorsChanged: boolean | null; pairingChanged: boolean | null; newPair: string | null;
  completedLevel: number | null; animationArrivalFrame: number | null;
}
export function pairedPassageReturnClause(facts: PassageReturnFacts): Clause {
  const square = noun('square', { modifier: 'moving', ink: facts.actorInk });
  const clauses: Clause[] = [];
  if (facts.stableBoard && facts.landed !== null) clauses.push(action('reach', { subject: square, object: at(facts.landing), tense: 'past',
    ...(!facts.landed ? { negative: true as const } : {}),
    ...(facts.landed && facts.crossing ? { destination: { preposition: 'beyond' as const, term: noun('opening', { location: at(facts.crossing.to) }) } } : {}) }));
  if (facts.animationArrivalFrame !== null) clauses.push(action('show', { subject: reference('frame', facts.animationArrivalFrame + 1),
    content: action('occupy', { subject: square, object: noun('exit', { modifier: 'marked', location: at(facts.exit) }) }), tense: 'past' }));
  if (facts.pairingChanged) clauses.push(action('change', { subject: noun('pairing', { of: noun('opening', { plural: true }) }), tense: 'past' }));
  if (facts.indicatorsChanged) clauses.push(action('change', { subject: noun('indicator', { of: noun('passage'), plural: true }), tense: 'past' }));
  if (facts.indicatorsConfirmed === false) clauses.push(action('confirm', { subject: noun('return'), object: noun('indicator', { modifier: 'expected', plural: true }), negative: true, tense: 'past' }));
  if (facts.completedLevel !== null) clauses.push(action('complete', { object: reference('level', facts.completedLevel), tense: 'past' }));
  if (!facts.stableBoard) clauses.push(action('confirm', { subject: noun('return'), object: noun('position', { modifier: 'final', of: square }), negative: true, tense: 'past' }));
  return sentences(...clauses);
}
