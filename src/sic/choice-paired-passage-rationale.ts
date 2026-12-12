import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, reference, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

type Frame = { box: NativeBox; point: NativePoint; color: number; area: number };
type Crossing = { pair: { key: string; frames: readonly Frame[] }; from: Frame; to: Frame };
type PassageStep = { point: NativePoint; crossing?: Crossing };
export interface PairedPassageChoiceFacts {
  kind: 'switch' | 'cross' | 'approach' | 'exit'; confirmedPair: boolean; neutral: boolean;
  completeCoverage: boolean; switching: boolean; remainingVisits: number; routeLength: number;
  switchDistances: readonly number[]; rejected: readonly string[]; route: readonly PassageStep[];
  pairs: unknown; markings: unknown;
  actor: { point: NativePoint; color: number; side: number }; goal: Frame;
  pairProof?: { key: string; beforeRef: string; afterRef: string };
  switch?: { point: NativePoint; badge: NativeBox; color: number; start?: NativePoint; unpaired?: readonly NativePoint[] };
}
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const opening = (frame: Frame) => noun('opening', { location: at(frame.point) });
const moving = (facts: PairedPassageChoiceFacts) => noun('square', { modifier: 'moving', ink: facts.actor.color, location: at(facts.actor.point) });
const exit = (facts: PairedPassageChoiceFacts) => noun('exit', { modifier: 'marked', ink: facts.goal.color, location: at(facts.goal.point) });

function pairing(facts: PairedPassageChoiceFacts, crossing: Crossing): Clause {
  const openings = facts.neutral ? pair(opening(crossing.from), opening(crossing.to))
    : noun('opening',{plural:true,location:pair(at(crossing.from.point),at(crossing.to.point))});
  return facts.neutral
    ? sentences(action('share', { subject: openings, object: noun('pattern', { modifier: 'internal' }) }),
      action('appear', { subject: noun('pattern', { article:'this' }),
        destination: { preposition: 'on', term: noun('indicator', { of: noun('passage'), plural: true }) } }))
    : sentences(action('share', { subject: openings, object: pair(noun('border', { ink: crossing.from.color }), noun('size', { modifier: 'same' })) }),
      action('match', { subject: noun('color', { of: noun('mark', { modifier: 'internal', plural: true }) }),
        object: noun('color', { of: noun('square',{modifier:'moving'}) }) }));
}

/** Captured from the selected route, current pairing and measured visit memory.
 * The first crossing and the complete coverage route have different horizons. */
export function pairedPassageChoice(facts: PairedPassageChoiceFacts, evidence: readonly string[]) {
  const step = facts.route[0];
  if (!step) return undefined;
  const nextCrossing = facts.route.findIndex(item => !!item.crossing);
  const crossing = nextCrossing < 0 ? undefined : facts.route[nextCrossing]!.crossing;
  const switchLanding = !!facts.switching && !!facts.switch && !!crossing && !facts.confirmedPair
    && same(facts.route[nextCrossing]!.point, facts.switch.point);
  const why: Clause[] = [];
  const square = moving(facts);
  if (facts.switching && facts.switch) {
    const { point, badge, color, start, unpaired } = facts.switch;
    const tile = noun('tile', { modifier: 'marked', location: at(point) });
    // planSwitchRoute skips coverage search entirely for an incomplete pairing.
    if (unpaired?.length) why.push(action('have', { subject: noun('opening', {
      ...(unpaired.length > 1 ? { plural: true as const } : {}), location: termList(...unpaired.map(at)) }),
      object: noun('opening', { article: 'no', modifier: 'matching' }) }));
    else why.push(action('find', { subject: noun('search'), object: noun('route', { article: 'a', modifier: 'complete' }),
      negative: true, tense: 'past', destination: { preposition: 'through', term: noun('pairing', { modifier: 'current' }) } }));
    why.push(action('match', { subject: noun('border', { of: tile, ink: color }),
      object: noun('color', { of: noun('bar', { location: at([badge[0], badge[1]]) }) }) }));
    // The comparison belongs to the start of the chosen prefix. Only routeLength
    // counts down while SIC follows the already chosen approach.
    const [best, other] = facts.switchDistances;
    if (best !== undefined && facts.switchDistances.length > 1) {
      why.push(action('compare', { subject: noun('search', { ...(start ? { location: at(start) } : {}) }),
        object: count('site', facts.switchDistances.length, undefined, 'untested'), tense: 'past' }));
      if (facts.switchDistances.length === 2 && other !== undefined) {
        why.push(relate('and',
          action('require', { subject: noun('tile', { modifier: 'marked' }), object: count('move', best), tense: 'past' }),
          action('require', { subject: noun('site', { modifier: 'other' }), object: count('move', other), tense: 'past' })));
      } else why.push(action('require', { subject: noun('approach', { modifier: 'shortest' }),
        object: count('move', best), tense: 'past' }));
    }
    if (switchLanding && step.crossing) {
      why.push(action('transfer', { subject: noun('entry', { location: at(step.crossing.from.point) }),
        object: noun('square'), tense: 'would', destination: { preposition: 'beyond', term: opening(step.crossing.to) },
        purpose: action('reach', { object: noun('tile', { modifier: 'marked' }) }) }));
    } else if (facts.routeLength > 1 || !start || !same(start, facts.actor.point) || facts.switchDistances.length < 2) {
      why.push(action('remain', { subject: count('move', facts.routeLength),
        purpose: action('reach', { object: noun('tile', { modifier: 'marked' }),
          ...(switchLanding && crossing ? { destination: { preposition: 'through' as const, term: opening(crossing.from) } } : {}) }) }));
    }
    why.push(check(action('change', { subject: noun('contact', { location: noun('tile', { modifier: 'marked' }) }),
      object: noun('pairing', { modifier: 'current' }) })));
  } else if (!facts.remainingVisits) {
    why.push(action('confirm', { subject: noun('return', { modifier: 'earlier', plural: true }), object: noun('visit', { modifier: 'required', plural: true }), tense: 'past' }),
      action('require', { subject: noun('route', { modifier: 'shortest' }), object: count('move', facts.routeLength),
        purpose: action('reach', { object: exit(facts) }) }),
      action('preserve', { subject: noun('route', { modifier: 'selected' }), object: noun('connection', { modifier: 'current', plural: true }) }));
  }
  if (step.crossing && !switchLanding) {
    const link = step.crossing;
    if (facts.confirmedPair) {
      // A return can confirm a pair without having tested this direction. Bind
      // the action number only through an actual, cited return for that pair.
      const proof = facts.pairProof;
      const pairedReturn = proof?.key === link.pair.key && proof.beforeRef !== proof.afterRef
        && evidence.includes(proof.beforeRef) && evidence.includes(proof.afterRef) ? proof.afterRef : undefined;
      if (pairedReturn) why.push(action('confirm', { subject: noun('crossing', { modifier: 'earlier',
        evidenceActionRef: pairedReturn }), object: noun('connection'),
        destination: { preposition: 'between', term: pair(opening(link.from), opening(link.to)) }, tense: 'past' }));
      else why.push(pairing(facts, link));
      const later = facts.route.slice(1).find(leg => !!leg.crossing)?.crossing;
      const aim = facts.switching && facts.switch ? noun('tile', { modifier: 'marked', location: at(facts.switch.point) })
        : later ? opening(later.from) : !facts.remainingVisits ? exit(facts) : undefined;
      if (aim) why.push(action('allow', { subject: noun('landing', { modifier: 'planned', location: at(step.point) }),
        tense: 'would', object: noun('square'), purpose: action('reach', { object: aim }) }));
      else why.push(check(action('reach', { subject: square, object: at(step.point),
        destination: { preposition: 'beyond', term: opening(link.to) } })));
    } else {
      why.push(pairing(facts, link));
      why.push(check(action('transfer', { subject: noun('entry', { location: at(link.from.point) }), object: square,
        destination: { preposition: 'beyond', term: opening(link.to) } })));
    }
  } else if (crossing && !switchLanding) {
    // A movement across the floor already identifies the moving square.
    // Preserve both opening sites, the cost of this leg and the total.
    const actor = noun('square',{ink:facts.actor.color,location:at(facts.actor.point)});
    why.push(action('reach', { subject: actor, tense: 'can',
      object: noun('crossing', { modifier: 'next', location: at(crossing.from.point) }),
      along: noun('floor'),
      destination: { preposition: 'in', term: count('move', nextCrossing + 1) } }),
      pairing(facts, crossing), action('suggest', { subject: noun('appearance', { modifier: 'matching' }),
        object: noun('connection', { article: 'a' }), destination: { preposition: 'between', term: noun('opening', { plural: true }) } }));
  }
  if (facts.remainingVisits && !facts.switching) {
    if (!facts.completeCoverage) why.push(action('remain', { subject: count('visit', facts.remainingVisits, undefined, 'unverified') }));
    const objective = facts.completeCoverage
      ? relate('and', action('cover', { object: count('visit',facts.remainingVisits,undefined,'remaining') }), action('reach', { object: exit(facts) }))
      : action('reach', { object: noun('passage', { modifier: 'unverified' }) });
    // The first crossing can be the whole *local* route. Do not add
    // its cost twice, or imply that this also covers the rest of the board.
    if (!facts.completeCoverage && crossing && nextCrossing>0 && nextCrossing+1===facts.routeLength) {
      why.push(action('reach',{subject:noun('route',{modifier:'shortest'}),object:noun('passage',{modifier:'unverified'})}));
    } else {
      // Full coverage was optimized over routes that include the exit.
      // Do not assign that minimum to the local approach to the opening.
      const subject = facts.completeCoverage ? noun('plan',{modifier:'shortest complete'})
        : noun('route',{modifier:'shortest',of:noun('plan',{modifier:'next'})});
      why.push(action('need', { subject,
        object: count('move', facts.routeLength), purpose: objective }));
    }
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
