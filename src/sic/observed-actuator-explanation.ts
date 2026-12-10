import type { NativeBox, NativeObservation, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { relativeArrangementProject, type RelativeArrangementCell, type RelativeArrangementFeature, type RelativeArrangementLayout } from '../logos-engine/v6-relative-arrangements-geometry.ts';
import type { ActuatorChoiceFacts } from './choice-structure-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';
import { action, check, count, input, noun, pair, reference, sentences, site, type Clause } from './reasoning-english.ts';

export interface ObservedActuatorChoiceFacts extends ActuatorChoiceFacts {
  readonly point: NativePoint; readonly pieceInk?: number; readonly pieceCount: number; readonly goalFree?: boolean;
  readonly arrangementComparison?: ActuatorArrangementComparison;
}
interface Placement { readonly from: NativePoint; readonly to: NativePoint; readonly value: number }
export interface ActuatorArrangementComparison {
  readonly cost: number; readonly firstDifference: number; readonly preferred: Placement; readonly alternative: Placement;
  readonly selectedFrom: NativePoint | null; readonly selectedPreferredDestination: NativePoint | null;
  readonly selectedAlternativeDestination: NativePoint | null;
}
const equal = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((v, i) => v === b[i]);
const cell = (p: NativePoint) => site(p[0] + 1, p[1] + 1, 'cell');
const panelCell = (p: NativePoint) => noun('cell', { of: noun('panel'), location: cell(p) });
const selectedPiece = () => noun('piece', { modifier: 'selected' });
const otherPieces = (amount: number) => amount === 1 ? noun('piece', { modifier: 'other' }) : count('piece', amount, undefined, 'other');

/** The next landing belongs to this click; the destination belongs to the whole measured route. */
export function observedActuatorExplanation(f: ObservedActuatorChoiceFacts, evidence: readonly string[]) {
  const why: Clause[] = [], expected: Clause[] = [];
  let criterion: string;
  if (f.kind === 'place' && f.expected && f.goal) {
    criterion = 'actuators.compose_measured_route';
    if (f.marker && f.nextMarker) why.push(action('move', { subject: input(6, f.point), object: noun('mark', { of: noun('control') }),
      origin: panelCell(f.marker), destination: { preposition: 'to', term: panelCell(f.nextMarker) }, tense: 'should' }));
    why.push(action('predict', { subject: noun('effect', { modifier: 'measured', plural: true }),
      object: noun('landing', { modifier: 'next', location: cell(f.expected) }) }));
    if (f.routeClicks !== undefined) why.push(action('reach', { subject: noun('route', { of: count('click', f.routeClicks) }),
      object: noun('destination', { modifier: 'planned', location: cell(f.goal) }), instrument: noun('effect', { modifier: 'measured', plural: true }), tense: 'can' }));
    if (equal(f.expected, f.goal)) why.push(action('match', { subject: noun('landing', { modifier: 'next' }), object: noun('destination', { modifier: 'planned' }) }));
    expected.push(check(action('reach', { subject: selectedPiece(), object: noun('landing', { modifier: 'next', location: cell(f.expected) }) })),
      ...(f.pieceCount > 1 ? [check(action('keep', { subject: otherPieces(f.pieceCount - 1), object: noun('position', { plural: true }) }))] : []));
  } else if (f.kind === 'learn') {
    criterion = f.goal ? 'actuators.measure_needed_axis' : 'actuators.measure_unresolved_axis';
    const axis = noun('displacement', { modifier: f.axis === 0 ? 'horizontal' : 'vertical', of: selectedPiece() });
    why.push(action('remain', { subject: noun('effect', { of: noun('control'), with: axis }), state: 'unknown' }),
      action('test', { subject: input(6, f.point), object: axis }));
    if (f.goal) why.push(action('require', { subject: noun('route', { of: noun('destination', { location: cell(f.goal) }) }), object: axis }));
    if (f.nextMarker) expected.push(check(action('reach', { subject: noun('mark', { of: noun('control') }), object: panelCell(f.nextMarker) })));
    expected.push(action('measure', { object: axis }), check(action('remain', { subject: noun('position', {
      modifier: f.axis === 0 ? 'vertical' : 'horizontal', of: selectedPiece() }), state: 'unchanged' })));
  } else {
    criterion = f.measuredRoute ? 'actuators.select_measured_route' : f.goal ? 'actuators.select_displaced_piece' : 'actuators.expose_unmeasured_controls';
    const piece = noun('piece', { ...(f.pieceInk === undefined ? {} : { ink: f.pieceInk }), ...(f.piece ? { location: cell(f.piece) } : {}) });
    if (f.goal) why.push(action('reach', { subject: piece,
      object: noun('destination', { of: noun('arrangement', { modifier: 'selected' }), location: cell(f.goal) }), tense: 'must' }));
    else why.push(action('require', { subject: piece, object: noun('measurement', { of: noun('control', { plural: true }) }) }));
    if (f.goalFree && f.goal) why.push(action('be', { subject: noun('destination', { location: cell(f.goal) }), object: noun('cell', { modifier: 'free' }) }));
    why.push(action('reveal', { subject: noun('selection', { of: piece }), object: noun('mark', { of: noun('control', { plural: true }), plural: true }), tense: 'can' }));
    if (f.measuredRoute && f.goal && f.routeClicks !== undefined) why.push(action('begin', { subject: noun('selection'), object: noun('route', { of: count('click', f.routeClicks) }),
      destination: { preposition: 'toward', term: noun('destination', { modifier: 'planned', location: cell(f.goal) }) }, tense: 'can' }));
    expected.push(check(action('be', { subject: noun('selection'), location: f.piece ? cell(f.piece) : piece })),
      check(action('keep', { subject: count('piece', f.pieceCount, f.pieceCount), object: noun('position', { plural: true }) })));
  }
  if (f.arrangementClicks !== undefined) why.push(action('minimize', { subject: noun('arrangement', { modifier: 'selected' }),
    object: noun('count', { of: count('click', f.arrangementClicks) }), destination: { preposition: 'among', term: noun('arrangement', { modifier: 'compared', plural: true }) } }));
  if (f.arrangementTie && f.arrangementComparison) {
    const comparison = f.arrangementComparison, samePiece = equal(comparison.preferred.from, comparison.alternative.from);
    why.push(action('use', { subject: noun('comparison', { modifier: 'new' }),
      object: noun('position', { modifier: 'current', of: noun('piece', { plural: true }), plural: true }) }),
    action('require', { subject: noun('arrangement', { article: 'each', modifier: 'tied' }), object: count('click', comparison.cost) }));
    if (samePiece) why.push(action('be', { subject: noun('piece', { modifier: 'first', with: noun('destination', { article: 'a', modifier: 'different' }) }),
      object: noun('piece', { ink: comparison.preferred.value, location: cell(comparison.preferred.from) }) }));
    const first = samePiece ? noun('destination', { article: 'its', modifier: 'selected', location: cell(comparison.preferred.to) })
      : noun('piece', { modifier: 'selected', location: cell(comparison.preferred.from) });
    const other = samePiece ? noun('destination', { article: 'its', modifier: 'competing', location: cell(comparison.alternative.to) })
      : noun('piece', { modifier: 'competing', location: cell(comparison.alternative.from) });
    why.push(action('precede', { subject: first, object: other, instrument: noun('order', { of: pair(noun('row'), noun('column')) }) }));
    if (f.kind === 'place' && comparison.selectedFrom && f.selected && equal(comparison.selectedFrom, f.selected)
      && comparison.selectedAlternativeDestination && comparison.selectedPreferredDestination
      && !equal(comparison.selectedAlternativeDestination, comparison.selectedPreferredDestination)) why.push(equal(comparison.selectedAlternativeDestination, comparison.selectedFrom)
      ? action('keep', { subject: noun('arrangement', { modifier: 'competing' }), object: selectedPiece(),
        location: cell(comparison.selectedFrom), tense: 'would' })
      : action('reach', { subject: noun('route', { modifier: 'competing', of: selectedPiece() }),
        object: noun('destination', { location: cell(comparison.selectedAlternativeDestination) }), tense: 'would' }));
  } else if (f.arrangementTie) why.push(action('compare', { subject: noun('order', { of: pair(noun('row'), noun('column')) }),
    object: noun('position', { of: noun('piece', { article: 'each' }) }), destination: { preposition: 'before', term: noun('destination', { of: noun('piece', { article: 'each' }) }) } }),
  action('resolve', { subject: noun('mismatch', { modifier: 'first', of: noun('placement', { plural: true }) }), object: noun('tie', { of: noun('cost') }) }));
  return choiceRationale(criterion, sentences(...why), { ...f }, evidence, { expected: sentences(...expected),
    goal: action('match', { object: noun('arrangement', { of: noun('reference') }) }) });
}

export interface ActuatorReturnChoice { readonly kind: 'select' | 'learn' | 'place'; readonly piece?: NativePoint;
  readonly pad?: string; readonly marker?: NativePoint; readonly expected?: NativePoint; readonly goal?: NativePoint;
  readonly routeClicks?: number; readonly axis?: 0 | 1 }
interface Piece { readonly xy: NativePoint; readonly value: number }
export interface ObservedActuatorReturn {
  readonly [key: string]: unknown;
  readonly schema: 'sic.observed-actuator-return.v1'; readonly beforeRef: string; readonly afterRef: string;
  readonly choice: ActuatorReturnChoice; readonly shape: NativePoint; readonly board: NativeBox;
  readonly reference: readonly RelativeArrangementFeature[]; readonly beforePieces: readonly Piece[]; readonly selectedBefore: Piece | null;
  /** Read from the public before image, not from the requested control marker. Optional for older v1 records. */
  readonly markerBefore?: NativePoint | null;
  readonly returned: null | { readonly pieces: readonly Piece[]; readonly selected: Piece | null; readonly marker: NativePoint | null;
    readonly controlMarkers: number; readonly landing: NativePoint | null; readonly preserved: number; readonly expectedOthers: number;
    readonly predictionMatched: boolean; readonly matchesReference: boolean };
  readonly frameIndex: number | null; readonly completedLevel: number | null;
}
const integer = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) >= 0;
const point = (value: unknown): value is NativePoint => Array.isArray(value) && value.length === 2 && value.every(integer);
const box = (value: unknown): value is NativeBox => Array.isArray(value) && value.length === 4 && value.every(integer)
  && value[0]! <= value[2]! && value[1]! <= value[3]!;
const piece = (value: Piece) => !!value && point(value.xy) && integer(value.value);
const pieces = (values: readonly Piece[]) => Array.isArray(values) && values.length > 0 && values.every(piece)
  && new Set(values.map(p => p.xy.join(','))).size === values.length;
const raster = (rows: NativeRows) => Array.isArray(rows) && rows.length > 0 && Array.isArray(rows[0]) && rows[0].length > 0
  && rows.every(row => Array.isArray(row) && row.length === rows[0]!.length && row.every(integer));
const contains = (values: readonly Piece[], p: Piece) => values.some(candidate => candidate.value === p.value && equal(candidate.xy, p.xy));
const compactPiece = (p: RelativeArrangementCell): Piece => ({ xy: p.xy, value: p.value });
function sameReference(pieces: readonly Piece[], model: readonly RelativeArrangementFeature[]): boolean {
  return pieces.length === model.length && pieces.some(p => model.some(feature => p.value === feature.value
    && model.every(other => pieces.some(found => found.value === other.value
      && found.xy[0] === other.xy[0] + p.xy[0] - feature.xy[0] && found.xy[1] === other.xy[1] + p.xy[1] - feature.xy[1]))));
}
function measuredMotion(before: readonly Piece[], selected: Piece | null, returned: readonly Piece[], returnedSelected: Piece | null,
  marker: NativePoint | null, choice: ActuatorReturnChoice) {
  const others = choice.kind === 'select' ? before : before.filter(p => !selected || !equal(p.xy, selected.xy));
  const preserved = others.filter(p => contains(returned, p)).length;
  let landing: NativePoint | null = null;
  if (choice.kind === 'select') landing = returnedSelected?.xy ?? null;
  else if (selected && returnedSelected?.value === selected.value && preserved === others.length) landing = returnedSelected.xy;
  else if (selected && preserved === others.length) {
    const moved = returned.filter(p => p.value === selected.value && !contains(others, p));
    if (moved.length === 1) landing = moved[0]!.xy;
  }
  const markerMatched = choice.kind === 'select' || !!(marker && choice.marker && equal(marker, choice.marker));
  const predictionMatched = returned.length === before.length && preserved === others.length && markerMatched && !!landing
    && (choice.kind === 'select' ? !!choice.piece && equal(landing, choice.piece)
      : choice.kind === 'place' ? !!choice.expected && equal(landing, choice.expected)
        : !!selected && choice.axis !== undefined && landing[choice.axis === 0 ? 1 : 0] === selected.xy[choice.axis === 0 ? 1 : 0]);
  return { landing, preserved, expectedOthers: others.length, predictionMatched };
}
function compatible(layout: RelativeArrangementLayout, next: RelativeArrangementLayout, preservePanels = true) {
  return equal(layout.board, next.board) && layout.size === next.size && equal(layout.shape, next.shape)
    && equal(layout.terrain, next.terrain) && equal(layout.legend.box, next.legend.box)
    && layout.legend.features.length === next.legend.features.length && layout.legend.features.every(p => next.legend.features.some(q => p.value === q.value && equal(p.xy, q.xy)))
    && (!preservePanels || layout.pads.length === next.pads.length && layout.pads.every(p => next.pads.some(q => p.ref === q.ref
      && p.pitch === q.pitch && equal(p.origin, q.origin) && equal(p.shape, q.shape))));
}

/** Only a matching public old-board image can confirm the arrangement at a terminal boundary. */
export function measureObservedActuatorReturn(args: { before: NativeObservation; after: NativeObservation; first: NativeRows; second: NativeRows;
  frames: readonly NativeRows[]; layout: RelativeArrangementLayout; choice: ActuatorReturnChoice }): ObservedActuatorReturn | undefined {
  const { before, after, first, second, frames, layout, choice } = args;
  if (!raster(first)) return;
  const completed = after.levels_completed === before.levels_completed + 1;
  if (!completed && (before.level_epoch !== after.level_epoch || before.state !== after.state || before.levels_completed !== after.levels_completed)) return;
  const beforePieces = layout.objects.map(compactPiece), selectedBefore = layout.selected ? compactPiece(layout.selected) : null;
  let measuredBefore: RelativeArrangementLayout | null;
  try { measuredBefore = relativeArrangementProject(before, first, layout); } catch { return; }
  if (!measuredBefore || !compatible(layout, measuredBefore) || measuredBefore.objects.length !== beforePieces.length
    || !measuredBefore.objects.every(p => contains(beforePieces, p))
    || !equal(measuredBefore.selected?.xy ?? [], selectedBefore?.xy ?? []) || measuredBefore.selected?.value !== selectedBefore?.value) return;
  const markerBefore = choice.kind === 'select' ? null : measuredBefore.pads.find(p => p.ref === choice.pad)?.selected?.xy ?? null;
  const measure = (rows: NativeRows, observation: NativeObservation): NonNullable<ObservedActuatorReturn['returned']> | null => {
    if (!raster(rows) || rows.length !== first.length || rows[0]!.length !== first[0]!.length) return null;
    let next: RelativeArrangementLayout | null;
    try { next = relativeArrangementProject(observation, rows, layout); } catch { return null; }
    // Selection can expose a different set of controls for another piece. The board and reference remain the identity guard.
    if (!next || !compatible(layout, next, choice.kind !== 'select')) return null;
    const current = next.objects.map(compactPiece), selected = next.selected ? compactPiece(next.selected) : null;
    const marker = next.pads.find(p => p.ref === choice.pad)?.selected?.xy ?? null;
    return { pieces: current, selected, marker, controlMarkers: next.pads.filter(p => p.selected !== null).length,
      ...measuredMotion(beforePieces, selectedBefore, current, selected, marker, choice), matchesReference: sameReference(current, layout.legend.features) };
  };
  let returned: ObservedActuatorReturn['returned'] = null, frameIndex: number | null = null;
  if (completed) {
    const allowed = new Set(publicCompletionFrames(before, after, second, frames.filter(raster)));
    if (!sameReference(beforePieces, layout.legend.features)) for (let index = 0; index < frames.length; index++) {
      if (!allowed.has(frames[index]!)) continue;
      const candidate = measure(frames[index]!, before);
      if (candidate?.matchesReference) { returned = candidate; frameIndex = index; break; }
    }
  } else returned = measure(second, after);
  return { schema: 'sic.observed-actuator-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
    choice: { ...choice }, shape: layout.shape, board: layout.board, reference: layout.legend.features,
    beforePieces, selectedBefore, markerBefore, returned, frameIndex, completedLevel: completed ? before.level_epoch : null };
}

export function readObservedActuatorReturn(value: unknown, beforeRef: string, afterRef: string): ObservedActuatorReturn | undefined {
  if (!value || typeof value !== 'object') return;
  const f = value as ObservedActuatorReturn, c = f.choice;
  if (f.schema !== 'sic.observed-actuator-return.v1' || f.beforeRef !== beforeRef || f.afterRef !== afterRef
    || !point(f.shape) || f.shape.some(v => v < 1) || !box(f.board) || !pieces(f.beforePieces)
    || !pieces(f.reference) || f.beforePieces.some(p => p.xy.some((v, i) => v >= f.shape[i]!))
    || f.selectedBefore !== null && (!piece(f.selectedBefore) || !contains(f.beforePieces, f.selectedBefore))
    || f.markerBefore !== undefined && f.markerBefore !== null && !point(f.markerBefore)
    || !c || !['select', 'learn', 'place'].includes(c.kind) || [c.goal, c.expected, c.piece, c.marker].some(p => p !== undefined && !point(p))
    || c.routeClicks !== undefined && (!integer(c.routeClicks) || c.routeClicks < 1)
    || c.kind === 'select' && !c.piece || c.kind !== 'select' && (typeof c.pad !== 'string' || !c.marker || !f.selectedBefore)
    || c.kind === 'select' && f.markerBefore != null
    || c.kind === 'place' && (!c.expected || !c.goal) || c.kind === 'learn' && c.axis !== 0 && c.axis !== 1
    || f.frameIndex !== null && !integer(f.frameIndex) || f.completedLevel !== null && (!integer(f.completedLevel) || f.completedLevel < 1)) return;
  if (f.returned === null) return f.frameIndex === null ? structuredClone(f) : undefined;
  const r = f.returned;
  if (!pieces(r.pieces) || r.pieces.some(p => p.xy.some((v, i) => v >= f.shape[i]!))
    || r.selected !== null && (!piece(r.selected) || !contains(r.pieces, r.selected))
    || r.marker !== null && !point(r.marker) || !integer(r.controlMarkers) || r.landing !== null && !point(r.landing)
    || !integer(r.preserved) || !integer(r.expectedOthers) || typeof r.predictionMatched !== 'boolean' || typeof r.matchesReference !== 'boolean'
    || f.completedLevel !== null && (f.frameIndex === null || !r.matchesReference) || f.completedLevel === null && f.frameIndex !== null) return;
  const measured = measuredMotion(f.beforePieces, f.selectedBefore, r.pieces, r.selected, r.marker, c);
  if (!equal(measured.landing ?? [], r.landing ?? []) || measured.preserved !== r.preserved || measured.expectedOthers !== r.expectedOthers
    || measured.predictionMatched !== r.predictionMatched || r.matchesReference !== sameReference(r.pieces, f.reference)) return;
  return structuredClone(f);
}

export function composeObservedActuatorReturn(f: ObservedActuatorReturn): Clause {
  const clauses: Clause[] = [], r = f.returned, c = f.choice;
  if (c.kind === 'learn') {
    const mark = noun('mark', { of: noun('control') });
    if (r?.marker && f.markerBefore) clauses.push(equal(r.marker, f.markerBefore)
      ? action('remain', { subject: mark, state: 'unchanged', location: panelCell(r.marker), tense: 'past' })
      : action('move', { subject: mark, origin: panelCell(f.markerBefore), destination: { preposition: 'to', term: panelCell(r.marker) }, tense: 'past' }));
    else if (r?.marker) clauses.push(action('reach', { subject: mark, object: panelCell(r.marker), tense: 'past' }));
    else clauses.push(action('remain', { subject: noun('position', { of: mark }), state: 'unconfirmed' }));
  }
  if (r?.landing) {
    if (c.kind === 'select') clauses.push(action('move', { subject: noun('selection'), destination: { preposition: 'to', term: cell(r.landing) }, tense: 'past' }));
    else if (c.kind === 'learn' && f.selectedBefore) clauses.push(action('move', { subject: selectedPiece(), origin: cell(f.selectedBefore.xy),
      destination: { preposition: 'to', term: cell(r.landing) }, tense: 'past' }));
    else clauses.push(action('reach', { subject: selectedPiece(), object: cell(r.landing), tense: 'past' }));
    if (r.preserved === r.expectedOthers && r.expectedOthers) clauses.push(action('keep', { subject: c.kind === 'select'
      ? count('piece', r.preserved, r.expectedOthers) : otherPieces(r.preserved),
      object: noun('position', { plural: true }), tense: 'past' }));
    if (c.kind === 'place' && c.goal) {
      if (r.predictionMatched) clauses.push(action('match', { subject: noun('landing', { modifier: 'observed' }), object: noun('landing', { modifier: 'next', of: noun('prediction') }) }));
      if (!equal(r.landing, c.goal)) clauses.push(action('remain', { subject: noun('destination', { modifier: 'planned', location: cell(c.goal) }), state: 'unconfirmed' }),
        ...(r.predictionMatched && c.routeClicks && c.routeClicks > 1 ? [action('require', { subject: noun('route', { modifier: 'planned' }),
          object: count('click', c.routeClicks - 1, undefined, 'remaining'), destination: { preposition: 'toward' as const, term: cell(c.goal) }, tense: 'would' })] : []));
      else clauses.push(action('reach', { subject: selectedPiece(), object: noun('destination', { modifier: 'planned', location: cell(c.goal) }), tense: 'past' }));
    }
    if (c.kind === 'select' && r.controlMarkers) clauses.push(action('show', { subject: noun('panel', { of: noun('control'), plural: true }),
      object: count('mark', r.controlMarkers), tense: 'past' }));
  } else clauses.push(action('remain', { subject: c.kind === 'select' ? noun('selection') : noun('landing', { of: selectedPiece() }), state: 'unconfirmed' }));
  if (r && (r.preserved !== r.expectedOthers || r.pieces.length !== f.beforePieces.length)) clauses.push(action('remain', {
    subject: noun('position', { of: noun('piece', { modifier: 'other', plural: true }), plural: true }), state: 'unconfirmed' }));
  if (r?.matchesReference) clauses.push(action('match', { subject: noun('position', { modifier: 'relative', of: noun('piece', { plural: true }), plural: true }),
    object: noun('example', { modifier: 'visible' }), ...(f.frameIndex === null ? {} : { location: reference('frame', f.frameIndex + 1) }) }));
  if (f.completedLevel !== null) {
    if (!r?.matchesReference) clauses.push(action('remain', { subject: noun('match', { of: noun('example', { modifier: 'visible' }) }), state: 'unconfirmed' }));
    clauses.push(action('record', { subject: noun('game'), object: noun('completion', { of: reference('level', f.completedLevel) }), tense: 'past' }));
  }
  return sentences(...clauses);
}
