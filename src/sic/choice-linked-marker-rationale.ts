import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, count, noun, pair, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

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
  readonly reflectionOutside?: boolean;
  readonly clearCorners?: boolean;
  readonly dotted?: boolean;
}

/** Explain the same component-wise floor mean used for placement. This
 * relation is a projection, not a claim about any later observation. */
function projectedCenter(points: readonly NativePoint[], projected: NativePoint) {
  const relation = noun(points.length === 2 ? 'midpoint' : 'averagePosition', {
    of: count('marker', points.length, points.length),
  });
  const means = [0,1].map(axis => points.reduce((sum,p) => sum + p[axis]!, 0) / points.length);
  const matches = means.every((v,i) => Math.floor(v) === projected[i]);
  const rounding: Clause[] = matches && means.some(v => !Number.isInteger(v)) ? [
    action('roundDown', { subject: such('SIC'), object: noun('coordinate', { article: 'each' }) }),
  ] : [];
  const calculation = noun(points.length === 2 ? 'midpoint' : 'averagePosition', {
    of: termList(...points.map(at)),
  });
  return { relation, calculation, rounding, matches };
}
export function linkedMarkerChoice(f: LinkedMarkerFacts, evidence: readonly string[]) {
  const piece = noun('piece', { modifier: 'central', location: at(f.actor) });
  const active = noun('marker', { modifier: 'active', location: at(f.active) });
  const passive = noun('marker', { modifier: 'other', location: at(f.passive) });
  const destination = noun('destination', { modifier: f.dotted ? 'dotted' : 'marked', location: at(f.goal) });
  const selected = noun('marker', { location: at(f.target) });
  const center = projectedCenter([f.passive, f.target], f.prediction);
  const basis: Clause[] = f.coupling ? [action('confirm', {
    subject: noun('return', { modifier: 'earlier', evidenceActionRef: f.coupling }),
    object: noun('movement', { of: piece }), tense: 'past',
  })] : [];
  const projection = relate('if',
    action('be', { subject: center.matches ? center.calculation : noun('center', { of: piece }), location: at(f.prediction), tense: 'would' }),
    action('move', { subject: active, destination: { preposition: 'to', term: at(f.target) } }));
  const atMidpoint = action('be', { subject: piece, location: center.relation });
  const why = f.intent === 'select' ? sentences(
    ...(f.reflectionOutside ? [action('be', { subject: noun('placement', { modifier: 'required', of: active }),
      destination: { preposition: 'outside', term: noun('board') } })] : []),
    action('be', { subject: passive, state: 'farther', destination: { preposition: 'from', term: destination } }),
    action('select', { object: selected, purpose: action('bring', {
      object: center.relation, destination: { preposition: 'toward', term: destination },
    }) }),
    action('stay', { subject: piece, manner: 'in place', destination: { preposition: 'during', term: noun('selection', { article: 'this' }) } }),
  ) : sentences(...basis,
    ...(projectedCenter([f.active, f.passive], f.actor).matches ? [atMidpoint] : []),
    ...(f.intent === 'align' && !same(f.prediction, f.goal) ? [action('use', {
      subject: noun('route'), object: noun('landing', { modifier: 'different', location: at(f.target) }),
    })] : []),
    ...(f.coupling ? [] : [check(action('affect', { subject: noun('movement', { of: active }), object: noun('position', { of: piece }) }))]),
    ...(f.intent === 'measure' && f.clearCorners ? [action('be', {
      subject: at(f.target), object: noun('placement', { modifier: 'first', with: noun('clearance', { article: undefined }) }),
    })] : []),
    projection, ...center.rounding,
    ...(same(f.prediction, f.goal) ? [action('align', { subject: noun('center', { modifier: 'projected' }),
      destination: { preposition: 'with', term: noun('center', { of: destination }) } })]
      : f.intent === 'measure' && f.clearCorners ? [] : [action('test', { object: noun('placement', { modifier: 'new', location: at(f.target) }) })]),
  );
  const expected = f.intent === 'select' ? check(relate('and',
    action('become', { subject: selected, state: 'active' }),
    action('stay', { subject: pair(count('marker',2,2), piece), manner: 'in place' })))
    : check(relate('and', action('reach', { subject: active, object: at(f.target) }),
      action('reach', { subject: piece, object: noun(center.matches ? 'midpoint' : 'center', { modifier: 'projected', location: at(f.prediction) }) })));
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
  const next = pickup ? noun('source', { of: f.selecting ? noun('color') : noun('color', { article: undefined }),
    location: at(f.destination) }) : destination;
  const contact = same(f.nextCenter, f.destination);
  const supplied = f.pickupQuarters?.filter((ink, i) => ink !== f.color && ink !== f.beforeQuarters?.[i]) ?? [];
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
  const projectedPoints = f.anchors.map(p => same(p, f.anchor) ? f.move : p);
  const center = projectedCenter(projectedPoints, f.nextCenter);
  const linked = !f.selecting && f.anchors.length >= 2 && f.anchors.filter(p => same(p, f.anchor)).length === 1
    && center.matches && projectedCenter(f.anchors, f.center).matches;
  const mechanism: Clause[] = f.confirmedAt ? [action('confirm', {
    subject: noun('return', { modifier: 'earlier', evidenceActionRef: f.confirmedAt }),
    object: noun('movement', { of: piece }), tense: 'past',
  })] : [action('require', { subject: noun('movement', { of: piece }), object: noun('test', { modifier: 'new' }) })];
  if (linked) {
    mechanism.length = 0;
    mechanism.push(f.confirmedAt
      ? action('show', { subject: noun('return', { modifier: 'earlier', evidenceActionRef: f.confirmedAt }), tense: 'past',
          content: action('follow', { subject: piece, object: center.relation }) })
      : action('be', { subject: piece, location: center.relation }));
  }
  const projection = relate(linked ? 'if' : 'when', action('be', {
    subject: linked ? center.calculation : noun('center', { of: piece }), location: at(f.nextCenter), tense: 'would',
  }), action('move', { subject: linked ? noun('marker', { location: at(f.anchor) }) : marker,
    destination: { preposition: 'to', term: at(f.move) } }));
  const progress = contact ? action('reach', { subject: noun('center', { modifier: 'projected' }), object: next })
    : linked ? action('need', { subject: noun('route'), object: count('move', f.remaining, undefined, 'additional'),
      purpose: action('reach', { object: next }) })
    : action('have', { subject: noun('route'), object: count('move', f.remaining, undefined, 'remaining'),
      destination: { preposition: 'before', term: noun('contact', { with: next }) } });
  const colorGoal: Clause[] = pickup && supplied.length ? [
    ...(contact && !f.selecting ? [] : [action('have', { subject: next, object: colors(supplied) })]),
    action('require', { subject: noun('pattern', { of: destination }), object: colors(supplied) }),
  ] : [];
  // Group by outcome and ink. A source can paint one quarter while leaving
  // an already painted neighbor intact, even if both finish the same color.
  const paintChecks: Clause[] = [];
  if (!f.selecting && contact && supplied.length && f.pickupQuarters?.length === 4 && f.beforeQuarters?.length === 4) {
    const quarters = ['upper left', 'upper right', 'lower left', 'lower right'] as const;
    for (const changed of [true, false]) {
      const groups = new Map<number, ReturnType<typeof noun>[]>();
      f.pickupQuarters.forEach((ink, i) => {
        const before = f.beforeQuarters![i]!;
        const after = ink === f.color ? before : ink;
        if ((before !== after) !== changed) return;
        const parts = groups.get(after) ?? [];
        parts.push(noun('quarter', { modifier: quarters[i]! }));
        groups.set(after, parts);
      });
      for (const [ink, parts] of groups) {
        const subject = parts.length === 1 ? parts[0]! : termList(...parts);
        if (changed) colorGoal.push(action('become', { subject, object: color(ink), tense: 'should' }));
        paintChecks.push(check(action(changed ? 'become' : 'remain', { subject, object: color(ink) })));
      }
    }
  }
  const preserve = f.earlierContacts.map(point => action('stay', {
    subject: noun('contact', { modifier: 'earlier', location: at(point) }), state: 'unchanged',
  }));
  const expected = f.selecting ? check(relate('and', action('become', { subject: marker, state: 'active' }),
    action('stay', { subject: noun('piece', { plural: true }), manner: 'in place' }))) : sentences(
    check(action('reach', { subject: piece, object: noun('center', { modifier: 'projected', location: at(f.nextCenter) }) })),
    ...paintChecks,
    ...(contact && !pickup ? [check(action('change', { subject: noun('color', { of: noun('mark', {
      plural: true, of: destination,
    }) }) }))] : []),
    ...preserve.map(clause => check(clause)),
  );
  // Keep the calculation visible but avoid describing the route three times.
  // A selection has no displacement of its own. The projection belongs to the next move.
  const compact = f.patterned && !pickup && !f.confirmedAt && f.anchors.length === 2
    && f.anchors.filter(p => same(p, f.anchor)).length === 1 && center.matches
    && projectedCenter(f.anchors, f.center).matches && f.remaining > 0 && !contact && f.otherGroups > 0;
  const shortReason = compact && sentences(...(f.selecting ? revision : revision.slice(-1)),
    ...(f.selecting ? selection : mechanism),
    ...(f.selecting ? [action('move', { subject: marker, tense:'would',
      destination: {preposition:'to',term:at(f.move)}, purpose: action('bring', {
        object: center.relation, destination: {preposition:'to',term:at(f.nextCenter)}
      }) })] : [projection]), ...center.rounding,
    action('need', { subject: noun('route'), object: count('move', f.remaining, undefined, 'additional'),
      purpose: action('reach', { object: next }) }),
    relate('and', action('fit', { subject: noun('piece', { modifier: 'complete' }), along: noun('route') }),
      action('stay', { subject: count('group', f.otherGroups, undefined, 'other'), manner: 'in place', tense: 'should' })));
  return choiceRationale('linked_group.' + (f.selecting ? 'select_for_next_move'
    : pickup ? 'prepare_required_colors' : f.confirmedAt ? 'reuse_measured_route' : 'test_projected_route'),
    shortReason || sentences(...revision, ...selection, ...mechanism, projection, ...(linked ? center.rounding : []),
      ...(linked && !f.confirmedAt ? [check(action('follow', {
        subject: noun('piece'), object: noun('center', { modifier: 'new' }),
      }))] : []), progress, ...colorGoal,
      ...(linked ? [action('fit', { subject: noun('piece', { modifier: 'complete' }),
        along: noun('route', { modifier: 'projected' }) })] : [
      action('have', { subject: noun('movement', { modifier: 'projected' }),
        object: noun('space'), destination: { preposition: 'for', term: noun('piece', { modifier: 'complete' }) } })]),
      ...(f.otherGroups ? [action('preserve', { subject: noun('route'), object: count('group', f.otherGroups, undefined, 'other') })] : [])),
    { ...f, rule: 'floor_mean_of_marker_positions', grammarDependency: ['average'] }, evidence,
    { goal: action('reach', { object: destination }), expected });
}
