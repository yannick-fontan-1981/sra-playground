import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, count, noun, pair, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const colors = (values: readonly number[]) => termList(...[...new Set(values)].map(color));

export interface LinkedMarkerFacts {
  readonly intent: 'measure' | 'select' | 'align';
  readonly actor: NativePoint;
  readonly active: NativePoint;
  readonly passive: NativePoint;
  readonly target: NativePoint;
  readonly prediction: NativePoint;
  readonly goal: NativePoint;
  readonly coupling: string | null;
}

/** Choice facts are captured before the command. The common grammar does not yet
 * name midpoint/average: the complete legacy account remains the display
 * fallback until those terms and an independent editorial review are integrated.
 * No criterion in this file is granted white admission by its producer. */
export function linkedMarkerChoice(f: LinkedMarkerFacts, evidence: readonly string[]) {
  const piece = noun('piece', { modifier: 'central', location: at(f.actor) });
  const active = noun('mark', { modifier: 'active', location: at(f.active) });
  const passive = noun('mark', { modifier: 'other', location: at(f.passive) });
  const destination = noun('destination', { modifier: 'marked', location: at(f.goal) });
  const selected = noun('mark', { location: at(f.target) });
  const basis: Clause[] = f.coupling ? [action('confirm', {
    subject: noun('return', { modifier: 'earlier', evidenceActionRef: f.coupling }),
    object: noun('movement', { of: piece }), tense: 'past',
  })] : [];
  const projection = relate('when',
    action('be', { subject: noun('center', { of: piece }), location: at(f.prediction), tense: 'would' }),
    action('move', { subject: active, destination: { preposition: 'to', term: at(f.target) } }));
  const why = f.intent === 'select' ? sentences(
    action('be', { subject: passive, state: 'farther', destination: { preposition: 'from', term: destination } }),
    action('select', { object: selected, purpose: action('prepare', {
      object: noun('movement', { of: piece }), destination: { preposition: 'toward', term: destination },
    }) }),
  ) : sentences(...basis,
    ...(f.intent === 'align' && !same(f.prediction, f.goal) ? [action('use', {
      subject: noun('route'), object: noun('landing', { modifier: 'different', location: at(f.target) }),
    })] : []),
    ...(f.coupling ? [] : [check(action('affect', { subject: noun('movement', { of: active }), object: noun('position', { of: piece }) }))]),
    projection,
    same(f.prediction, f.goal) ? action('align', { subject: noun('center', { modifier: 'projected' }),
      destination: { preposition: 'with', term: destination } })
      : action('test', { object: noun('placement', { modifier: 'new', location: at(f.target) }) }),
  );
  const expected = f.intent === 'select' ? check(relate('and',
    action('become', { subject: selected, state: 'active' }),
    action('stay', { subject: pair(pair(active, passive), piece), manner: 'in place' })))
    : check(relate('and', action('reach', { subject: active, object: at(f.target) }),
      action('reach', { subject: piece, object: noun('center', { modifier: 'projected', location: at(f.prediction) }) })));
  return choiceRationale('linked_marker.' + f.intent, why,
    { ...f, rule: 'floor_mean_of_two_marker_positions', grammarDependency: ['midpoint'] }, evidence,
    { goal: action('align', { object: piece, destination: { preposition: 'with', term: destination } }), expected });
}

export interface LinkedRejectedPlacement {
  readonly observationRef: string;
  readonly anchor: NativePoint;
  readonly destination: NativePoint;
  readonly prediction: NativePoint;
  readonly mismatch: string;
}

export interface LinkedGroupFacts {
  readonly selecting: boolean;
  readonly color: number;
  readonly patterned: boolean;
  readonly anchor: NativePoint;
  readonly move: NativePoint;
  readonly center: NativePoint;
  readonly nextCenter: NativePoint;
  readonly goal: NativePoint;
  readonly destination: NativePoint;
  readonly anchors: readonly NativePoint[];
  readonly remaining: number;
  readonly otherGroups: number;
  readonly earlierContacts: readonly NativePoint[];
  readonly confirmedAt: string | null;
  readonly pickupQuarters: readonly number[] | null;
  readonly beforeQuarters: readonly number[] | null;
  readonly lastRejected: LinkedRejectedPlacement | null;
}

export function linkedGroupRouteChoice(f: LinkedGroupFacts, evidence: readonly string[]) {
  const piece = noun('piece', { ...(f.patterned ? { modifier: 'patterned' as const } : { ink: f.color }), location: at(f.center) });
  const marker = noun('mark', { location: at(f.anchor) });
  const destination = noun('destination', { modifier: 'marked', location: at(f.goal) });
  const pickup = f.pickupQuarters !== null;
  const next = pickup ? noun('source', { of: noun('color'), location: at(f.destination) }) : destination;
  const contact = same(f.nextCenter, f.destination);
  const supplied = f.pickupQuarters?.filter((ink, i) => ink !== f.color && ink !== f.beforeQuarters?.[i]) ?? [];
  const kept = f.beforeQuarters?.filter(ink => ink !== f.color) ?? [];
  const rejected = f.lastRejected;
  const revision: Clause[] = rejected ? [action('confirm', {
    subject: noun('return', { modifier: 'earlier', evidenceActionRef: rejected.observationRef }),
    object: noun('placement', { modifier: 'predicted', location: at(rejected.prediction) }),
    negative: true, tense: 'past',
  }), action('exclude', { subject: noun('route', { modifier: 'new' }),
    object: noun('placement', { modifier: 'refused', location: at(rejected.destination) }) })] : [];
  const selection: Clause[] = f.selecting ? [
    action('select', { object: marker, purpose: action('prepare', {
      object: noun('movement', { modifier: 'next', of: piece }),
    }) }),
    action('stay', { subject: noun('piece', { plural: true }), manner: 'in place',
      destination: { preposition: 'during', term: noun('selection', { article: 'this' }) } }),
  ] : [];
  const mechanism: Clause[] = f.confirmedAt ? [action('confirm', {
    subject: noun('return', { modifier: 'earlier', evidenceActionRef: f.confirmedAt }),
    object: noun('movement', { of: piece }), tense: 'past',
  })] : [action('require', { subject: noun('movement', { of: piece }), object: noun('test', { modifier: 'new' }) })];
  const projection = relate('when', action('be', {
    subject: noun('center', { of: piece }), location: at(f.nextCenter), tense: 'would',
  }), action('move', { subject: marker, destination: { preposition: 'to', term: at(f.move) } }));
  const progress = contact ? action('reach', { subject: noun('center', { modifier: 'projected' }), object: next })
    : action('have', { subject: noun('route'), object: count('move', f.remaining, undefined, 'remaining'),
      destination: { preposition: 'before', term: noun('contact', { with: next }) } });
  const colorGoal: Clause[] = pickup && supplied.length ? [
    action('have', { subject: next, object: colors(supplied) }),
    action('require', { subject: noun('pattern', { of: destination }), object: colors(supplied) }),
  ] : [];
  const preserve = f.earlierContacts.map(point => action('stay', {
    subject: noun('contact', { modifier: 'earlier', location: at(point) }), state: 'unchanged',
  }));
  const expected = f.selecting ? check(relate('and', action('become', { subject: marker, state: 'active' }),
    action('stay', { subject: noun('piece', { plural: true }), manner: 'in place' }))) : sentences(
    check(action('reach', { subject: piece, object: noun('center', { modifier: 'projected', location: at(f.nextCenter) }) })),
    ...(contact && pickup && supplied.length ? [check(action('include', {
      subject: noun('pattern', { of: piece }), object: colors(supplied),
    })), ...(kept.length ? [check(action('keep', { subject: piece, object: colors(kept) }))] : [])] : []),
    ...(contact && !pickup ? [check(action('change', { subject: noun('color', { of: noun('mark', {
      plural: true, of: destination,
    }) }) }))] : []),
    ...preserve.map(clause => check(clause)),
  );
  return choiceRationale('linked_group.' + (f.selecting ? 'select_for_next_move'
    : pickup ? 'prepare_required_colors' : f.confirmedAt ? 'reuse_measured_route' : 'test_projected_route'),
    sentences(...revision, ...selection, ...mechanism, projection, progress, ...colorGoal,
      action('have', { subject: noun('movement', { modifier: 'projected' }),
        object: noun('space'), destination: { preposition: 'for', term: noun('piece', { modifier: 'complete' }) } }),
      ...(f.otherGroups ? [action('preserve', { subject: noun('route'), object: count('group', f.otherGroups, undefined, 'other') })] : [])),
    { ...f, rule: 'floor_mean_of_marker_positions', grammarDependency: ['average'] }, evidence,
    { goal: action('reach', { object: destination }), expected });
}
