import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { ShapePurpose } from './marker-stop-shape-purpose.ts';
import { choiceRationale } from './choice-rationale.ts';
import type { MarkerChoiceFacts, StopMarkerFacts } from './choice-structure-rationales.ts';
import { stopShapeBox, type StopScene } from './marker-stop-placement.ts';
import { action, check, color, compareTerms, count, input, noun, pair, relate, sentences, site, termList,
  type Clause, type Term } from './reasoning-english.ts';

const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const command = (value: string) => input(Number(value.slice(6)));
const center = ([l, t, r, b]: readonly number[]): NativePoint => [Math.round((l! + r!) / 2), Math.round((t! + b!) / 2)];
const fixedPieces = () => action('stay', { subject: noun('piece', { modifier: 'other', plural: true }), manner: 'in place' });
const locatedPiece = (at: NativePoint, ink?: number) => noun('piece', { modifier: 'selected', location: pixel(at), ...(ink === undefined ? {} : { ink }) });

export interface MarkerPlacementDisplay {
  readonly highlightInk: number;
  readonly pieceInk: number | null;
  /** Other tracked bodies on this leg, not a promise about the rest of the route. */
  readonly otherProjections?: readonly { readonly before: NativePoint; readonly projected: NativePoint }[];
  readonly unobservedSupportPixels?: number;
  readonly acquisitionOffsets?: readonly NativePoint[];
  readonly backgroundInk?: number;
  /** Opposite probes actually rejected by the native acquisition filter, before ranking. */
  readonly excludedProbes?: readonly {
    readonly input: string; readonly point: NativePoint;
    readonly reason: 'unavailable' | 'already_tested' | 'outside' | 'occupied';
  }[];
}


function measuredControls(value: unknown): readonly (readonly [string, NativePoint])[] {
  if (!Array.isArray(value)) return [];
  const entries: readonly unknown[] = value, controls: (readonly [string, NativePoint])[] = [];
  for (const entry of entries) {
    if (!Array.isArray(entry)) continue;
    const fields: readonly unknown[] = entry;
    if (typeof fields[0] !== 'string' || !Array.isArray(fields[1])) continue;
    const vector: readonly unknown[] = fields[1], x = vector[0], y = vector[1];
    if (vector.length === 2 && typeof x === 'number' && Number.isFinite(x) && typeof y === 'number' && Number.isFinite(y))
      controls.push([fields[0], [x, y]]);
  }
  return controls;
}

/** Used only by the native marker-placement family. Its fallback projection
 * keeps the common composer. No command, assignment or acquisition order changes. */
export function markerPlacementChoice(f: MarkerChoiceFacts, d: MarkerPlacementDisplay, evidence: readonly string[]) {
  const button = command(f.command), controls = measuredControls(f.acquiredControls);
  const highlight = noun('pixel', { modifier: 'highlighted', ink: d.highlightInk, location: pixel(f.cursor) });
  const piece = locatedPiece(f.from ?? f.cursor, d.pieceInk ?? undefined);
  const why: Clause[] = [], expected: Clause[] = [];
  let criterion: string;
  if (f.mode === 'cycle') {
    criterion = f.knownSelector ? 'reuse_selector' : 'test_selector';
    if (!f.knownSelector) {
      if (controls.length) why.push(action('measure', { subject: noun('test', { modifier: 'earlier', plural: true }),
        object: noun('movement', { article: undefined }), instrument: termList(...controls.map(([key]) => command(key))), tense: 'past' }));
      why.push(
      f.unmeasured.length === 1 ? action('be', { subject: button, object: noun('command', { modifier: 'unmeasured', article: 'a' }) })
        : action('rank', { subject: button, state: 'first', destination: { preposition: 'among', term: termList(...f.unmeasured.map(command)) } }),
      action('test', { subject: button, object: noun('change', { of: noun('selection') }), tense: 'can' }));
    } else {
      if (!f.complete) why.push(action('be', { subject: noun('measurement', { of: noun('piece', { plural: true }), plural: true }),
        state: 'complete', negative: true }),
        action('use', { object: button, purpose: action('identify', { object: noun('piece', { article: 'a', modifier: 'different' }) }) }));
      else if (f.placement && f.from && f.from.every((value, i) => value === f.placement!.pose[i])
        && d.pieceInk === f.placement.ink) why.push(action('cover', { subject: piece,
          object: { ...count('mark', f.placement.markers, undefined, 'assigned'), ink: f.placement.ink } }),
        action('use', { object: button, purpose: action('select', { object: noun('piece', { article: 'a', modifier: 'different' }) }) }));
      else why.push(action('require', { subject: noun('route', { modifier: 'selected' }),
        object: noun('selection', { of: noun('piece', { article: 'a', modifier: 'different' }) }) }));
      why.push(action('confirm', { subject: noun('return', { modifier: 'earlier' }),
        object: noun('change', { of: noun('selection'), with: button }), tense: 'past' }));
    }
    why.push(check(action('change', { subject: button, object: noun('selection') })));
    expected.push(action('identify', { object: noun('piece', { with: noun('highlight') }), destination: { preposition: 'after', term: button } }),
      check(action('stay', { subject: noun('piece', { plural: true }), manner: 'in place' })));
  } else if (f.next && f.mode === 'move') {
    criterion = f.contact ? 'verify_color_contact' : f.source ? 'approach_color_source' : 'follow_assigned_fit';
    why.push(action('move', { subject: button, object: piece, destination: { preposition: 'to', term: pixel(f.next) }, tense: 'should' }));
    if (f.placement) {
      const target = noun('placement', { modifier: 'assigned', location: pixel(f.placement.pose) });
      why.push(action('cover', { subject: target, object: { ...count('mark', f.placement.markers, undefined, 'assigned'), ink: f.placement.ink }, tense: 'can' }));
      if (f.source || f.contact) why.push(action('require', { subject: target, object: color(f.placement.ink) }));
      else if (f.reducingCommands?.includes(f.command)) why.push(action('reduce', { subject: button,
        object: noun('distance', { of: piece }), destination: { preposition: 'to', term: target } }));
      else if (f.from && f.routeCommands !== undefined) {
        // This is the geometry of the chosen route, never a claim that BFS
        // ranked the moves by distance. Detours need not reduce the gap.
        const pose = f.placement.pose;
        const others = d.otherProjections;
        const gap = (at: NativePoint) => Math.abs(at[0] - pose[0]) + Math.abs(at[1] - pose[1]);
        const beforeGap = gap(f.from), afterGap = gap(f.next);
        if (afterGap === 0 && beforeGap > 0) why.push(action('reach', {
          subject: piece, object: target, tense: 'should' }));
        else if (afterGap < beforeGap) why.push(action('reduce', { subject: button,
          object: noun('distance', { of: piece }), destination: { preposition: 'to', term: target } }));
        else why.push(action('prepare', { subject: noun('move', { modifier: 'projected' }), object: target }));
        if (others?.length && others.every(({ before, projected }) =>
          before[0] === projected[0] && before[1] === projected[1])) {
          why.push(action('stay', { subject: noun('piece', { modifier: 'other', plural: true }),
            manner: 'in place', tense: 'can' }));
        }
      } else why.push(action('prepare', { subject: noun('move', { modifier: 'projected' }), object: target }));
    }
    if (f.contact) why.push(action('change', { subject: noun('contact', { modifier: 'projected', location: pixel(center(f.contact.box)) }),
      object: noun('color', { of: piece }), destination: { preposition: 'to', term: color(f.contact.color) }, tense: 'may' }));
    else if (f.source) why.push(action('approach', { subject: noun('move', { modifier: 'projected' }),
      object: noun('source', { modifier: 'candidate', location: pixel(center(f.source)) }) }));
    if ((f.reducingCommands?.length ?? 0) > 1) why.push(action('reduce', {
      subject: termList(...f.reducingCommands!.map(command)), object: noun('distance'),
      destination: { preposition: 'to', term: noun('placement', { modifier: 'assigned' }) } }),
      action('rank', { subject: button, state: 'first',
        destination: { preposition: 'among', term: termList(...f.reducingCommands!.map(command)) },
        instrument: noun('order', { of: noun('measurement', { article: undefined }) }) }));
    if (f.routeCommands !== undefined) why.push(action('require', { subject: noun('route', { modifier: 'selected' }), object: count('command', f.routeCommands) }),
      action('be', { subject: noun('route', { modifier: 'selected' }), object: noun('route', { modifier: 'shortest' }),
        destination: { preposition: 'within', term: noun('model') } }));
    expected.push(check(relate('and', action('reach', { subject: piece, object: pixel(f.next) }), fixedPieces())));
    if ((d.unobservedSupportPixels ?? 0) > 0) expected.push(action('extend', {
      subject: noun('outline', { modifier: 'projected' }), destination: { preposition: 'beyond', term: noun('board', { modifier: 'visible' }) } }),
      action('compare', { object: noun('outline', { modifier: 'visible' }) }));
    if (f.contact) expected.push(check(action('be', { subject: noun('color', { of: noun('piece', { modifier: 'selected' }) }), object: color(f.contact.color) })));
  } else {
    criterion = f.acquisitionProjection ? 'distinguish_following_pixels' : f.oppositeUnmeasured ? 'measure_missing_opposite'
      : f.active === null ? 'identify_highlight_support' : 'measure_remaining_control';
    if (f.acquisitionProjection) {
      why.push(action('support', { subject: noun('measurement', { modifier: 'earlier', plural: true }),
        object: noun('movement', { modifier: 'predicted', with: button }) }),
        action('move', { subject: button, object: highlight, destination: { preposition: 'to', term: pixel(f.acquisitionProjection) }, tense: 'should' }),
        action('test', { subject: noun('movement'), object: noun('relationship', { of: pair(noun('highlight'), noun('pixel', { modifier: 'adjacent', plural: true })) }) }));
      const candidates = f.acquisitionCandidates ?? [], selected = candidates.find(candidate => candidate.input === f.command);
      if (selected) {
        const tied = candidates.filter(candidate => candidate.rank === selected.rank);
        if (tied.length === candidates.length) why.push(action('tie', {
          subject: noun('score', { of: termList(...tied.map(candidate => command(candidate.input))), plural: true }) }));
        else {
          why.push(action('have', { subject: noun('test', { modifier: 'selected' }),
            object: noun('score', { modifier: 'lowest' }) }));
          const riskier = candidates.filter(candidate => candidate.risk > selected.risk);
          if (riskier.length) why.push(compareTerms(noun('risk', { of: noun('contact'), with: button }), 'is less than',
            noun('risk', { of: noun('contact'), with: termList(...riskier.map(candidate => command(candidate.input))) })));
          const vector = controls.find(([key]) => key === f.command)?.[1];
          const prior = vector && d.acquisitionOffsets?.find(offset => vector[0] * offset[1] !== vector[1] * offset[0]);
          if (selected.independent && vector && prior) why.push(action('compare', { subject: noun('test', { modifier: 'selected' }),
            object: noun('movement', { modifier: vector[0] ? 'horizontal' : 'vertical', article: undefined }),
            destination: { preposition: 'with', term: noun('measurement', { modifier: 'earlier',
              of: noun('movement', { modifier: prior[0] ? 'horizontal' : 'vertical', article: undefined }) }) } }));
          if (selected.backgroundMatching && candidates.some(candidate => !candidate.backgroundMatching) && d.backgroundInk !== undefined)
            why.push(action('match', { subject: noun('pixel', { modifier: 'visible', location: pixel(f.acquisitionProjection) }),
              object: color(d.backgroundInk) }));
        }
        for (const excluded of d.excludedProbes ?? []) {
          // An absent candidate alone is not evidence of a collision.
          if (excluded.input === f.command || candidates.some(candidate => candidate.input === excluded.input)) continue;
          const other = command(excluded.input);
          const reason = excluded.reason === 'occupied'
            ? action('occupy', { subject: noun('piece', { article: 'a', modifier: 'measured' }), object: pixel(excluded.point) })
            : excluded.reason === 'outside'
            ? action('be', { subject: noun('landing', { modifier: 'projected', with: other }),
              destination: { preposition: 'outside', term: noun('board') } })
            : excluded.reason === 'already_tested'
            ? action('use', { subject: noun('test', { modifier: 'earlier' }), object: other, location: pixel(f.cursor), tense: 'past' })
            : action('be', { subject: other, object: noun('command', { article: 'a', modifier: 'available' }), negative: true });
          why.push(relate('because', action('exclude', { subject: noun('search'), object: other, tense: 'past' }), reason));
        }
        if (tied.length > 1) why.push(action('rank', { subject: button, state: 'first',
          destination: { preposition: 'among', term: termList(...tied.map(candidate => command(candidate.input))) },
          instrument: noun('order', { of: noun('measurement', { article: undefined }) }) }));
      }
      expected.push(check(action('reach', { subject: highlight, object: pixel(f.acquisitionProjection) })));
    } else if (f.oppositeUnmeasured) why.push(action('lack', { subject: noun('displacement', { modifier: 'measured', with: button }),
      object: noun('displacement', { modifier: 'opposite' }) }), action('test', { object: noun('movement', { location: pixel(f.cursor) }), instrument: button }));
    else why.push(f.active === null ? action('mark', { subject: highlight, object: noun('piece', { modifier: 'controlled' }), tense: 'may' })
      : action('require', { subject: piece, object: noun('measurement', { of: noun('control', { modifier: 'remaining', plural: true }) }) }),
      action('rank', { subject: button, state: 'first', destination: { preposition: 'among', term: count('command', f.unmeasured.length, undefined, 'unmeasured') } }));
    expected.push(action('compare', { object: pair(noun('position', { of: highlight }), noun('position', { of: noun('piece', { modifier: 'adjacent', plural: true }), plural: true })),
      destination: { preposition: 'after', term: button } }),
    check(action('move', { subject: noun('pixel', { modifier: 'adjacent', plural: true }),
      destination: { preposition: 'with', term: noun('highlight') } })));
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
  readonly temporaryFit?: ShapePurpose;
  readonly visibleBox?: NativeBox;
  readonly materialRevision?: { readonly expected: number; readonly actual: number; readonly ref: string } | null;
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
function lineEnds(piece: Piece) {
  if (piece.shape.kind === 'frame') {
    const [l, t, r, b] = piece.shape.box;
    return [{ axis: 'horizontal' as const, start: [l, t] as NativePoint, end: [r, t] as NativePoint },
      { axis: 'horizontal' as const, start: [l, b] as NativePoint, end: [r, b] as NativePoint },
      { axis: 'vertical' as const, start: [l, t] as NativePoint, end: [l, b] as NativePoint },
      { axis: 'vertical' as const, start: [r, t] as NativePoint, end: [r, b] as NativePoint }];
  }
  const { horizontal: [l, y, r], vertical: [t, x, b] } = piece.shape;
  return [{ axis: 'horizontal' as const, start: [l, y] as NativePoint, end: [r, y] as NativePoint },
    { axis: 'vertical' as const, start: [x, t] as NativePoint, end: [x, b] as NativePoint }];
}
function shapeCheck(piece: Piece, visibleBox?: NativeBox): Clause[] {
  const box = stopShapeBox(piece.shape);
  const clipped = visibleBox && (box[0] < visibleBox[0] || box[1] < visibleBox[1] || box[2] > visibleBox[2] || box[3] > visibleBox[3]);
  if (piece.shape.kind === 'frame' && !clipped) return [
    check(action('be', { subject: noun('center', { of: noun('outline', { modifier: 'selected' }) }), location: pixel(center(box)) })),
    check(action('be', { subject: noun('color', { of: noun('outline', { modifier: 'selected' }) }), object: color(piece.color) })),
    check(relate('and', action('have', { subject: noun('outline', { modifier: 'selected' }), object: noun('width', { article: 'a', of: count('pixel', box[2] - box[0] + 1) }) }),
      action('have', { subject: noun('outline', { modifier: 'selected' }), object: noun('height', { article: 'a', of: count('pixel', box[3] - box[1] + 1) }) }))),
  ];
  const result: Clause[] = clipped ? [action('extend', { subject: noun('outline', { modifier: 'projected' }),
    destination: { preposition: 'beyond', term: noun('board', { modifier: 'visible' }) } })] : [];
  const visible = lineEnds(piece).flatMap(line => {
    if (!visibleBox) return [line];
    const [l, t, r, b] = visibleBox, [sx, sy] = line.start, [ex, ey] = line.end;
    if (line.axis === 'horizontal') return sy < t || sy > b || ex < l || sx > r ? []
      : [{ ...line, start: [Math.max(sx, l), sy] as NativePoint, end: [Math.min(ex, r), ey] as NativePoint }];
    return sx < l || sx > r || ey < t || sy > b ? []
      : [{ ...line, start: [sx, Math.max(sy, t)] as NativePoint, end: [ex, Math.min(ey, b)] as NativePoint }];
  });
  if (visible.length) result.push(check(action('be', { subject: noun('color', { of: noun('shape', { modifier: 'selected' }) }), object: color(piece.color) })));
  for (const line of visible) result.push(check(action('extend', { subject: noun('line', { modifier: line.axis,
    ...(clipped ? { of: noun('outline', { modifier: 'visible' }) } : {}) }),
    origin: pixel(line.start), destination: { preposition: 'to', term: pixel(line.end) } })));
  return result;
}

function explainShapeChange(before: Piece, next: Piece, final: Piece, known: boolean): Clause[] {
  const contact = noun('contact', { modifier: known ? 'measured' : 'untested' }), tense = known ? 'can' as const : 'may' as const;
  if (before.shape.kind === 'frame' && next.shape.kind === 'frame') {
    const b = stopShapeBox(before.shape), n = stopShapeBox(next.shape), target = stopShapeBox(final.shape);
    return (['width', 'height'] as const).filter((_, i) => b[i + 2]! - b[i]! !== n[i + 2]! - n[i]!).flatMap((dimension) => {
      const i = dimension === 'width' ? 0 : 1;
      return [action('change', { subject: contact, object: noun(dimension, { of: noun('outline', { modifier: 'selected' }) }),
        origin: count('pixel', b[i + 2]! - b[i]! + 1), destination: { preposition: 'to', term: count('pixel', n[i + 2]! - n[i]! + 1) }, tense }),
        action('require', { subject: noun('placement', { modifier: 'final' }),
          object: noun(dimension, { article: 'a', of: count('pixel', target[i + 2]! - target[i]! + 1) }) })];
    });
  }
  const original = lineEnds(before), projected = lineEnds(next), finalLines = lineEnds(final);
  return projected.flatMap((line, i) => {
    const prior = original[i], target = finalLines[i];
    if (!prior || prior.start.every((v, j) => v === line.start[j]) && prior.end.every((v, j) => v === line.end[j])) return [];
    const clauses: Clause[] = [action('change', { subject: contact,
      object: noun('endpoint', { modifier: 'projected', plural: true, of: noun('line', { modifier: line.axis }) }),
      origin: pair(pixel(prior.start), pixel(prior.end)),
      destination: { preposition: 'to', term: pair(pixel(line.start), pixel(line.end)) }, tense })];
    if (target) clauses.push(action('extend', { subject: noun('line', { modifier: target.axis, of: noun('shape', { modifier: 'final' }) }),
      origin: pixel(target.start), destination: { preposition: 'to', term: pixel(target.end) } }));
    return clauses;
  });
}

function explainTemporaryFit(proof: ShapePurpose, final: Piece): Clause[] {
  const length = proof.projected[proof.axis + 2]! - proof.projected[proof.axis] + 1;
  const temporary = noun(proof.axis === 0 ? 'width' : 'height',
    { modifier: 'temporary', article: 'a', of: count('pixel', length) });
  const route = noun('route', { modifier: 'selected' });
  const outline = noun('outline', { modifier: 'selected' });
  const result: Clause[] = [];
  if (proof.kind === 'acquire') {
    result.push(action('use', { subject: route, object: temporary,
      purpose: action('touch', { object: noun('source', { ink: proof.source.color }), location: pixel(proof.edge) }) }));
  } else {
    const [first, second] = proof.sources.map(s => noun('source', { ink: s.color, location: pixel(center(s.box)) }));
    result.push(action('use', { subject: route, object: temporary, purpose: action('move', {
      object: outline, destination: { preposition: 'between', term: pair(first!, second!) } }) }),
      action('keep', { subject: outline, object: noun('color', { article: 'its', ink: final.color }), tense: 'can' }));
  }
  result.push(action('restore', { subject: noun('contact', { article: 'a', modifier: 'later' }),
    object: noun('dimension', { modifier: 'final', plural: true }), tense: 'can' }));
  return result;
}

/** Distinguish this return, the next contact and the final marker fit. The
 * display consists only of the same scenes already selected by the planner. */
export function markerStopChoice(f: StopMarkerFacts, d: MarkerStopDisplay, evidence: readonly string[]) {
  const before = d.before.pieces[d.before.active]!, next = d.expected.pieces[d.before.active]!;
  const incoming = d.expected.pieces[d.expected.active]!, button = command(d.command);
  const why: Clause[] = [], expected: Clause[] = [];
  let criterion: string;
  if (d.materialRevision && d.materialRevision.actual === before.color) why.push(
    action('be', { subject: noun('color', { modifier: 'returned' }), object: color(d.materialRevision.actual), tense: 'past' }),
    action('be', { subject: noun('color', { modifier: 'expected' }), object: color(d.materialRevision.expected), tense: 'past' }),
    action('use', { subject: noun('search'), object: noun('color', { modifier: 'returned' }), tense: 'past',
      purpose: action('revise', { object: noun('route') }) }));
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
    else if (f.effect === 'shape') {
      why.push(...explainShapeChange(before, next, d.final, f.knownEffect));
      if (d.temporaryFit) why.push(...explainTemporaryFit(d.temporaryFit, d.final));
    }
    else why.push(action('move', { subject: button, object: shape(before), destination: { preposition: 'to', term: pixel(center(stopShapeBox(next.shape))) }, tense: 'should' }));
    if (f.contactIn !== undefined) {
      why.push(action('reach', { subject: noun('route', { modifier: 'projected' }), object: noun('contact', { article: 'a' }),
        extent: count('move', f.contactIn), tense: 'can', purpose: action('change', {
          object: noun(f.nextContact === 'material' ? 'color' : 'shape', { of: noun('piece', { modifier: 'selected' }) }),
          ...(f.nextContact === 'material' && d.nextContactPiece
            ? { destination: { preposition: 'to' as const, term: color(d.nextContactPiece.color) } } : {}) }) }));
      if (d.nextContactPiece) why.push(action('leave', { subject: noun('contact', { modifier: 'next' }),
        object: noun('center', { of: noun('piece', { modifier: 'selected' }) }),
        location: pixel(center(stopShapeBox(d.nextContactPiece.shape))), tense: 'can' }));
    }
    if (f.nextColor !== f.finalColor && f.requiredColorContactIn !== undefined
      && !(f.nextContact === 'material' && f.contactIn === f.requiredColorContactIn))
      why.push(action('reach', { subject: noun('route', { modifier: 'projected' }), object: noun('contact', { article: 'a' }),
        extent: count('move', f.requiredColorContactIn), tense: 'can', purpose: action('change', {
          object: noun('color', { of: noun('piece', { modifier: 'selected' }) }), destination: { preposition: 'to', term: color(f.finalColor) } }) }));
    why.push(action('require', { subject: noun('route', { modifier: 'remaining' }), object: count('move', f.remainingMoves) }),
      action('begin', { subject: noun('route', { modifier: 'remaining' }), destination: { preposition: 'with', term: button } }));
    expected.push(...shapeCheck(next, d.visibleBox), check(fixedPieces()));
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
    action('be', { subject: noun('route', { modifier: 'selected' }), object: noun('route', { modifier: 'shortest' }),
      destination: { preposition: 'within', term: noun('model') } }));
  return choiceRationale('marker_stop.' + criterion, sentences(...why), { ...f, display: d }, evidence,
    { goal: action('cover', { subject: noun('piece', { plural: true }), object: noun('mark', { modifier: 'assigned', plural: true }) }), expected: sentences(...expected) });
}
