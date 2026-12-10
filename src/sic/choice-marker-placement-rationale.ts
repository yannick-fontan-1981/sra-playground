import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import type { MarkerChoiceFacts, StopMarkerFacts } from './choice-structure-rationales.ts';
import { stopShapeBox, type StopScene } from './marker-stop-placement.ts';
import { action, check, color, count, input, noun, pair, relate, sentences, site, termList,
  type Clause, type Term } from './reasoning-english.ts';

const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const command = (value: string) => input(Number(value.slice(6)));
const center = ([l, t, r, b]: readonly number[]): NativePoint => [Math.round((l! + r!) / 2), Math.round((t! + b!) / 2)];
const fixedPieces = () => action('stay', { subject: noun('piece', { modifier: 'other', plural: true }), manner: 'in place' });
const locatedPiece = (at: NativePoint, ink?: number) => noun('piece', { modifier: 'selected', location: pixel(at), ...(ink === undefined ? {} : { ink }) });

export interface MarkerPlacementDisplay {
  readonly highlightInk: number;
  readonly pieceInk: number | null;
}

/** Used only by the native marker-placement family. Its fallback projection
 * keeps the common composer. No command, assignment or acquisition order changes. */
export function markerPlacementChoice(f: MarkerChoiceFacts, d: MarkerPlacementDisplay, evidence: readonly string[]) {
  const button = command(f.command);
  const highlight = noun('pixel', { modifier: 'highlighted', ink: d.highlightInk, location: pixel(f.cursor) });
  const piece = locatedPiece(f.from ?? f.cursor, d.pieceInk ?? undefined);
  const why: Clause[] = [], expected: Clause[] = [];
  let criterion: string;
  if (f.mode === 'cycle') {
    criterion = f.knownSelector ? 'reuse_selector' : 'test_selector';
    why.push(action('require', { subject: noun('route', { modifier: 'selected' }), object: noun('selection', { of: noun('piece', { modifier: 'different' }) }) }),
      f.knownSelector ? action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('change', { of: noun('selection'), with: button }), tense: 'past' })
        : action('lack', { subject: button, object: noun('displacement', { modifier: 'measured' }) }),
      check(action('change', { subject: button, object: noun('selection') })));
    expected.push(action('identify', { object: noun('piece', { with: noun('highlight') }), destination: { preposition: 'after', term: button } }),
      check(action('stay', { subject: noun('piece', { plural: true }), manner: 'in place' })));
  } else if (f.next && f.mode === 'move') {
    criterion = f.contact ? 'verify_color_contact' : f.source ? 'approach_color_source' : 'follow_assigned_fit';
    why.push(action('move', { subject: button, object: piece, destination: { preposition: 'to', term: pixel(f.next) }, tense: 'should' }));
    if (f.placement) {
      const target = noun('placement', { modifier: 'assigned', location: pixel(f.placement.pose) });
      why.push(action('cover', { subject: target, object: { ...count('mark', f.placement.markers, undefined, 'assigned'), ink: f.placement.ink }, tense: 'can' }));
      if (f.source || f.contact) why.push(action('require', { subject: target, object: color(f.placement.ink) }));
      else why.push(action('prepare', { subject: noun('move', { modifier: 'projected' }), object: target }));
    }
    if (f.contact) why.push(action('change', { subject: noun('contact', { modifier: 'projected', location: pixel(center(f.contact.box)) }),
      object: noun('color', { of: piece }), destination: { preposition: 'to', term: color(f.contact.color) }, tense: 'may' }));
    else if (f.source) why.push(action('approach', { subject: noun('move', { modifier: 'projected' }),
      object: noun('source', { modifier: 'candidate', location: pixel(center(f.source)) }) }));
    if ((f.reducingCommands?.length ?? 0) > 1) why.push(action('rank', { subject: button, state: 'first',
      destination: { preposition: 'among', term: count('command', f.reducingCommands!.length, undefined, 'compatible') },
      instrument: noun('order', { of: noun('measurement') }) }));
    if (f.routeCommands !== undefined) why.push(action('require', { subject: noun('route', { modifier: 'selected' }), object: count('command', f.routeCommands) }));
    expected.push(check(relate('and', action('reach', { subject: piece, object: pixel(f.next) }), fixedPieces())));
    if (f.contact) expected.push(check(action('be', { subject: noun('color', { of: noun('piece', { modifier: 'selected' }) }), object: color(f.contact.color) })));
  } else {
    criterion = f.acquisitionProjection ? 'distinguish_following_pixels' : f.oppositeUnmeasured ? 'measure_missing_opposite'
      : f.active === null ? 'identify_highlight_support' : 'measure_remaining_control';
    if (f.acquisitionProjection) {
      why.push(action('move', { subject: button, object: highlight, destination: { preposition: 'to', term: pixel(f.acquisitionProjection) }, tense: 'should' }),
        action('distinguish', { subject: noun('test'), object: noun('pixel', { modifier: 'following', plural: true }), tense: 'can' }));
      if (f.acquisitionCandidates?.length) why.push(action('minimize', { subject: noun('test', { modifier: 'selected' }),
        object: noun('score', { of: pair(noun('risk', { of: noun('contact') }), noun('overlap')) }),
        destination: { preposition: 'among', term: count('command', f.acquisitionCandidates.length, undefined, 'compared') } }));
      expected.push(check(action('reach', { subject: highlight, object: pixel(f.acquisitionProjection) })));
    } else if (f.oppositeUnmeasured) why.push(action('lack', { subject: noun('displacement', { modifier: 'measured', with: button }),
      object: noun('displacement', { modifier: 'opposite' }) }), action('test', { object: noun('movement', { location: pixel(f.cursor) }), instrument: button }));
    else why.push(f.active === null ? action('mark', { subject: highlight, object: noun('piece', { modifier: 'controlled' }), tense: 'may' })
      : action('require', { subject: piece, object: noun('measurement', { of: noun('control', { modifier: 'remaining', plural: true }) }) }),
      action('rank', { subject: button, state: 'first', destination: { preposition: 'among', term: count('command', f.unmeasured.length, undefined, 'unmeasured') } }));
    expected.push(action('compare', { object: pair(noun('position', { of: highlight }), noun('position', { of: noun('piece', { modifier: 'adjacent', plural: true }), plural: true })),
      destination: { preposition: 'after', term: button } }),
    action('identify', { object: noun('pixel', { modifier: 'following', plural: true, of: noun('highlight') }) }));
  }
  return choiceRationale('marker_placement.' + criterion, sentences(...why), { ...f, display: d }, evidence,
    { goal: action('cover', { subject: noun('piece', { modifier: 'controlled' }), object: noun('mark', { modifier: 'assigned', plural: true }) }),
      expected: sentences(...expected) });
}

type Piece = StopScene['pieces'][number];
export interface MarkerStopDisplay {
  readonly command: string;
  readonly before: StopScene;
  readonly expected: StopScene;
  readonly final: Piece;
  readonly nextContactPiece: Piece | null;
}

function shape(piece: Piece): Term {
  const at = pixel(center(stopShapeBox(piece.shape)));
  return piece.shape.kind === 'frame' ? noun('outline', { ink: piece.color, location: at })
    : noun('shape', { ink: piece.color, location: at,
      with: pair(noun('line', { modifier: 'horizontal' }), noun('line', { modifier: 'vertical' })) });
}
function marks(piece: Piece): Term {
  return { ...count('mark', piece.markers.length, undefined, 'assigned'), ink: piece.targetColor ?? piece.color };
}
function shapeCheck(piece: Piece): Clause[] {
  const box = stopShapeBox(piece.shape);
  if (piece.shape.kind === 'frame') return [
    check(action('be', { subject: noun('center', { of: noun('outline', { modifier: 'selected' }) }), location: pixel(center(box)) })),
    check(action('be', { subject: noun('color', { of: noun('outline', { modifier: 'selected' }) }), object: color(piece.color) })),
    check(relate('and', action('have', { subject: noun('outline', { modifier: 'selected' }), object: noun('width', { of: count('pixel', box[2] - box[0] + 1) }) }),
      action('have', { subject: noun('outline', { modifier: 'selected' }), object: noun('height', { of: count('pixel', box[3] - box[1] + 1) }) }))),
  ];
  const { horizontal: [l, y, r], vertical: [t, x, b] } = piece.shape;
  return [check(action('be', { subject: noun('color', { of: noun('shape', { modifier: 'selected' }) }), object: color(piece.color) })),
    check(action('extend', { subject: noun('line', { modifier: 'horizontal' }), origin: pixel([l, y]), destination: { preposition: 'to', term: pixel([r, y]) } })),
    check(action('extend', { subject: noun('line', { modifier: 'vertical' }), origin: pixel([x, t]), destination: { preposition: 'to', term: pixel([x, b]) } }))];
}

/** Distinguish this return, the next contact and the final marker fit. The
 * display consists only of the same scenes already selected by the planner. */
export function markerStopChoice(f: StopMarkerFacts, d: MarkerStopDisplay, evidence: readonly string[]) {
  const before = d.before.pieces[d.before.active]!, next = d.expected.pieces[d.before.active]!;
  const incoming = d.expected.pieces[d.expected.active]!, button = command(d.command);
  const why: Clause[] = [], expected: Clause[] = [];
  let criterion: string;
  if (f.selecting) {
    criterion = f.incomingCovered ? 'cycle_past_completed_piece' : 'select_unfinished_fit';
    why.push(before.markers.length ? action('cover', { subject: shape(before), object: marks(before) })
      : action('have', { subject: shape(before), object: noun('mark', { modifier: 'assigned', plural: true }), negative: true }),
    action('transfer', { subject: button, object: noun('highlight'), destination: { preposition: 'to', term: shape(incoming) }, tense: 'should' }),
    f.incomingCovered ? action('continue', { subject: button, object: noun('cycle', { of: noun('selection') }),
      purpose: action('reach', { object: noun('piece', { with: noun('fit', { modifier: 'unfinished' }) }) }) })
      : action('prepare', { subject: button, object: noun('placement', { of: shape(incoming) }) }));
    expected.push(check(relate('and', action('receive', { subject: shape(incoming), object: noun('highlight') }),
      action('stay', { subject: noun('shape', { plural: true }), manner: 'in place' }))));
  } else {
    criterion = f.effect ? f.effect === 'material' ? 'contact_color_on_selected_route' : 'contact_shape_on_selected_route'
      : f.contactIn !== undefined ? 'approach_next_contact' : 'follow_route_to_assigned_fit';
    why.push(action('prepare', { subject: noun('route', { modifier: 'selected' }),
      object: noun('placement', { modifier: 'projected', of: shape(d.final) }), purpose: action('cover', { object: marks(d.final) }) }));
    if (f.effect === 'material') why.push(action('change', { subject: noun('contact', { modifier: f.knownEffect ? 'measured' : 'untested' }),
      object: noun('color', { of: shape(before) }), origin: color(f.color), destination: { preposition: 'to', term: color(f.nextColor) }, tense: f.knownEffect ? 'can' : 'may' }));
    else if (f.effect === 'shape') why.push(action('change', { subject: noun('contact', { modifier: f.knownEffect ? 'measured' : 'untested' }),
      object: noun('shape', { of: shape(before) }), destination: { preposition: 'to', term: shape(next) }, tense: f.knownEffect ? 'can' : 'may' }));
    else why.push(action('move', { subject: button, object: shape(before), destination: { preposition: 'to', term: pixel(center(stopShapeBox(next.shape))) }, tense: 'should' }));
    if (f.contactIn !== undefined) why.push(action('reach', { subject: noun('route', { modifier: 'projected' }),
      object: noun('contact', { article: 'a',
        ...(d.nextContactPiece ? { location: pixel(center(stopShapeBox(d.nextContactPiece.shape))) } : {}) }),
      extent: count('move', f.contactIn), tense: 'can', purpose: action('change', {
        object: noun(f.nextContact === 'material' ? 'color' : 'shape', { of: noun('piece', { modifier: 'selected' }) }) }) }));
    if (f.nextColor !== f.finalColor && f.requiredColorContactIn !== undefined
      && !(f.nextContact === 'material' && f.contactIn === f.requiredColorContactIn))
      why.push(action('reach', { subject: noun('route', { modifier: 'projected' }), object: noun('contact', { article: 'a' }),
        extent: count('move', f.requiredColorContactIn), tense: 'can', purpose: action('change', {
          object: noun('color', { of: noun('piece', { modifier: 'selected' }) }), destination: { preposition: 'to', term: color(f.finalColor) } }) }));
    why.push(action('require', { subject: noun('route', { modifier: 'remaining' }), object: count('move', f.remainingMoves) }),
      action('begin', { subject: noun('route', { modifier: 'remaining' }), destination: { preposition: 'with', term: button } }));
    expected.push(...shapeCheck(next), check(fixedPieces()));
    if (f.incomingCovered && next.markers.length) expected.push(check(action('cover', { subject: shape(next),
      object: termList(...next.markers.map(at => noun('mark', { ink: next.targetColor ?? next.color, location: pixel(at) }))) })));
  }
  if (f.assignment) {
    why.push(action('require', { subject: noun('assignment', { modifier: 'selected', of: noun('piece', { modifier: 'all', plural: true }) }),
      object: count('move', f.assignment.cost, undefined, 'modeled') }));
    const bestOther = Math.min(...f.assignment.alternatives.map(other => other.cost));
    if (Number.isFinite(bestOther)) why.push(bestOther === f.assignment.cost
      ? sentences(action('tie', { subject: noun('cost', { modifier: 'lowest', plural: true }) }),
        action('keep', { subject: noun('search'), object: noun('assignment', { modifier: 'first' }) }))
      : action('be', { subject: noun('cost', { modifier: 'lowest', of: noun('assignment', { modifier: 'competing', plural: true }) }),
        object: count('move', bestOther, undefined, 'modeled') }));
  }
  if (f.routeStarts.length > 1) why.push(action('compare', { subject: noun('search'), object: count('command', f.routeStarts.length, undefined, 'initial'), tense: 'past' }),
    action('find', { subject: noun('search'), object: noun('route', { modifier: 'selected' }), state: 'first', tense: 'past' }));
  return choiceRationale('marker_stop.' + criterion, sentences(...why), { ...f, display: d }, evidence,
    { goal: action('cover', { subject: noun('piece', { plural: true }), object: noun('mark', { modifier: 'assigned', plural: true }) }), expected: sentences(...expected) });
}
