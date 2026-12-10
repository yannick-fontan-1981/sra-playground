import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, noun, pair, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

export type CompartmentGrowthPhase = 'feed' | 'grow' | 'connect' | 'encounter' | 'feed_route' | 'join_candidates'
  | 'prepare_route' | 'stage_growth' | 'advance_growth' | 'open_encounter' | 'advance_encounter';
type Piece = { box: NativeBox; color: number; area: number; room: number };
export interface CompartmentGrowthChoiceFacts {
  phase: CompartmentGrowthPhase;
  gate: NativePoint;
  opens: boolean;
  tracked: Piece;
  reference: Piece;
  companions: readonly Piece[];
  route: readonly { point: NativePoint; open: boolean }[];
  boundary: NativePoint | null;
  connectedBefore: boolean;
  connectedAfter: boolean;
  reachableBefore: number;
  newlyReachable: number;
  preservesAccess: boolean;
  preservesApproach: boolean;
  turns: number | null;
  reusesClock: boolean;
  matchingShape: boolean;
  learningEvidence: readonly string[];
  feeding: readonly { point: NativePoint; participants: number; resources: number; links: number; score: number }[];
}

const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const locatedPiece = (piece: Piece, modifier: 'tracked' | 'reference'): Term => noun('piece', {
  modifier, ink: piece.color,
  location: at([Math.floor((piece.box[0] + piece.box[2]) / 2), Math.floor((piece.box[1] + piece.box[3]) / 2)]),
});

/** Compose only the choice already selected by the compartment planner.
 * Neither ranking, route search nor native command selection runs here. */
export function composeCompartmentGrowthChoice(f: CompartmentGrowthChoiceFacts, evidence: readonly string[]) {
  const gate = noun('passage', { location: at(f.gate) });
  const tracked = locatedPiece(f.tracked, 'tracked'), reference = locatedPiece(f.reference, 'reference');
  const pending = f.route.filter(step => !step.open).length;
  const ready = f.tracked.area >= f.reference.area;
  const companionSize = f.companions.every(piece => piece.area < f.tracked.area) ? 'smaller' : 'other';
  const sizes = sentences(
    action('cover', { subject: tracked, object: count('pixel', f.tracked.area) }),
    action('cover', { subject: reference, object: count('pixel', f.reference.area) }));
  const routePending = action('have', { subject: noun('route', { modifier: 'planned' }),
    object: count('passage', pending, undefined, 'closed') });
  const trackedShort = noun('piece', { modifier: 'tracked' }), referenceShort = noun('piece', { modifier: 'reference' });
  const sizeSupportsContact = f.tracked.area === f.reference.area
    ? action('match', { subject: trackedShort, object: noun('size', { of: referenceShort }) })
    : compareTerms(noun('size', { of: trackedShort }), 'exceeds', noun('size', { of: referenceShort }));
  if (f.phase === 'encounter' && (!f.matchingShape || !f.learningEvidence.length)) return;
  if (f.phase === 'feed_route' && !f.feeding.length) return;
  const clauses: Clause[] = [];
  const checks: Clause[] = [check(action(f.opens ? 'open' : 'close', { subject: gate }))];
  const meeting = ['encounter', 'connect', 'open_encounter', 'advance_encounter'].includes(f.phase);
  const feeding = f.feeding[0];
  if (feeding) {
    clauses.push(action('connect', { subject: noun('route', { modifier: 'selected' }),
      object: pair(count('piece', feeding.participants), count('resource', feeding.resources)),
      destination: { preposition: 'through', term: count('passage', feeding.links) }, tense: 'can' }),
    action('divide', { subject: noun('comparison'),
      object: noun('product', { of: pair(count('piece', feeding.participants), count('resource', feeding.resources)) }),
      destination: { preposition: 'by', term: count('passage', feeding.links) } }),
    action('rank', { subject: noun('route', { modifier: 'selected' }), state: 'first',
      destination: { preposition: 'among', term: count('route', f.feeding.length, undefined, 'compared') } }),
    action('open', { object: gate, purpose: action('prepare', { object: noun('route'),
      origin: noun('piece', { modifier: 'small', plural: true }),
      destination: { preposition: 'to', term: noun('resource', { modifier: 'reachable', plural: true }) } }) }));
    if (f.feeding.length > 1 && f.feeding[1]!.score === feeding.score) clauses.push(
      action('follow', { subject: noun('route', { modifier: 'tied', plural: true }), object: noun('order', { of: noun('search') }) }));
    checks.push(check(action('use', { subject: noun('piece', { modifier: 'small', plural: true }),
      object: noun('resource', { modifier: 'reachable', plural: true }) })));
  } else {
    clauses.push(sizes);
    if (f.phase === 'encounter') {
      clauses.push(action('share', { subject: pair(trackedShort, referenceShort), object: noun('shape', { modifier: 'same' }) }),
        action('show', { subject: noun('test', { modifier: 'earlier' }), tense: 'past',
          content: action('open', { subject: noun('passage', { modifier: 'matching' }) }) }),
        action('open', { object: gate, purpose: action('test', { object: noun('encounter', { of: count('piece', 2) }) }) }),
        action('be', { subject: noun('result', { of: noun('encounter') }), state: 'unknown' }));
    } else if (f.phase === 'connect' || f.phase === 'open_encounter') {
      clauses.push(sizeSupportsContact);
      if (f.route.length) clauses.push(routePending);
      clauses.push(action('open', { object: gate, purpose: action('connect', { object: pair(tracked, reference) }) }));
    } else if (f.phase === 'advance_encounter') {
      clauses.push(action('have', { subject: count('piece', 2), object: noun('route', { modifier: 'open' }) }),
        action(f.reusesClock ? 'repeat' : 'use', { object: noun('click', { location: at(f.gate) }),
          purpose: action('advance', { object: count('turn', 1) }) }));
      if (f.connectedAfter) clauses.push(action('preserve', { subject: noun('click', { article: 'this' }),
        object: noun('connection', { of: count('piece', 2) }) }));
    } else if (f.phase === 'stage_growth') {
      clauses.push(ready ? relate('but', sizeSupportsContact, routePending) : routePending,
        action('be', { subject: gate, object: noun('passage', { modifier: 'next' }),
          destination: { preposition: 'on', term: noun('approach', { modifier: 'planned' }) } }),
        action('open', { object: gate, purpose: ready
          ? action('extend', { object: noun('approach', { modifier: 'planned' }),
            destination: { preposition: 'toward', term: referenceShort } })
          : action('reach', { object: count('piece', f.companions.length, undefined, companionSize) }) }));
      if (ready) clauses.push(action('contain', { subject: noun('compartment', { modifier: 'next' }),
        object: count('piece', f.companions.length, undefined, companionSize) }));
    } else if (f.phase === 'join_candidates') {
      clauses.push(compareTerms(count('pixel', f.tracked.area), 'is less than', count('pixel', f.reference.area)),
        action('open', { object: gate, purpose: action('prepare', { object: noun('route'),
          origin: tracked, destination: { preposition: 'to', term: count('piece', f.companions.length, undefined, 'other') } }) }));
      checks.push(check(action('reach', { subject: tracked, object: noun('piece', { modifier: 'other', plural: true }), tense: 'can' })));
    } else if (f.phase === 'advance_growth' || f.phase === 'grow') {
      clauses.push(action('reach', { subject: noun('piece', { modifier: 'tracked' }),
        object: count('piece', f.reachableBefore, undefined, 'other'), tense: 'can' }),
        action(f.opens ? 'open' : 'close', { object: gate, purpose: action('advance', { object: count('turn', 1) }) }));
      if (f.preservesAccess && f.preservesApproach) clauses.push(action('preserve', {
        subject: noun('click', { article: 'this' }), object: noun('route', { modifier: 'open' }), destination: { preposition: 'between', term: pair(trackedShort, noun('piece', { modifier: 'reachable', plural: true })) } }));
    } else if (f.phase === 'prepare_route') {
      clauses.push(ready ? relate('but', sizeSupportsContact, routePending) : routePending);
      const onRoute = f.route.some(step => step.point[0] === f.gate[0] && step.point[1] === f.gate[1]);
      clauses.push(action(f.opens ? 'open' : 'close', { object: gate,
        purpose: onRoute ? action('prepare', { object: noun('route'), destination: ready
          ? { preposition: 'toward', term: referenceShort }
          : { preposition: 'through', term: noun('resource', { modifier: 'larger', plural: true }) } })
          : action('advance', { object: count('turn', 1) }) }));
    } else if (f.phase === 'feed') {
      clauses.push(action('open', { object: gate, purpose: action('connect', {
        object: pair(noun('piece', { modifier: 'small', plural: true }), noun('resource', { modifier: 'reachable', plural: true })) }) }));
      checks.push(check(action('use', { subject: noun('piece', { modifier: 'small', plural: true }),
        object: noun('resource', { modifier: 'reachable', plural: true }) })));
    }
    if (meeting) checks.push(check(action('meet', { subject: pair(tracked, reference) })));
    else if (['grow', 'stage_growth', 'advance_growth', 'prepare_route'].includes(f.phase)) {
      if (ready && (f.phase === 'stage_growth' || f.phase === 'prepare_route')) {
        const onRoute = f.route.some(step => step.point[0] === f.gate[0] && step.point[1] === f.gate[1]);
        if (onRoute && f.opens) checks.push(check(action('have', { subject: noun('route', { modifier: 'planned' }),
          object: count('passage', pending - 1, undefined, 'closed') })));
        checks.push(action('compare', { object: noun('size', { of: tracked }),
          destination: { preposition: 'with', term: count('pixel', f.tracked.area) } }));
      } else checks.push(check(action('increase', { subject: noun('size', { of: tracked }),
        destination: { preposition: 'beyond', term: count('pixel', f.tracked.area) } })));
    }
  }
  if (!f.connectedAfter) {
    if (f.boundary && (f.boundary[0] !== f.gate[0] || f.boundary[1] !== f.gate[1])) clauses.push(
      action('remain', { subject: noun('passage', { location: at(f.boundary) }), state: 'closed',
        purpose: action('preserve', { object: noun('separation', { of: feeding ? reference : referenceShort }) }) }));
    else clauses.push(action('preserve', { subject: noun('click', { article: 'this' }),
      object: noun('separation', { of: feeding ? reference : referenceShort }) }));
  }
  if (f.turns !== null) {
    clauses.push(action('have', { subject: noun('reserve'), object: count('turn', f.turns, undefined, 'remaining') }));
    checks.push(check(action('change', { subject: noun('reserve'), origin: count('turn', f.turns),
      destination: { preposition: 'to', term: count('turn', f.turns - 1) } })));
  }
  return choiceRationale('growth_compartment.' + f.phase, sentences(...clauses), { ...f }, evidence,
    { expected: sentences(...checks) });
}
