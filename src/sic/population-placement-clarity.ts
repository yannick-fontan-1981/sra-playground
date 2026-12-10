import { measureReferencePopulation, referencePopulationNeighborhood, referencePopulationCellKey } from '../logos-engine/v6-reference-population-observation.ts';
import type { NativeBoardFocus, NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, count, input, noun, reference, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

type Cell = readonly [number, number];
type Body = { readonly cell: Cell; readonly appearance: number };
type PlannedColor = Body & { readonly neighbors: readonly Cell[]; readonly projectedMask?: number };
type WitnessedColor = PlannedColor & { readonly mask: number; readonly evidenceRef: string };
export type PopulationClarityScene = { readonly q: number; readonly offset: Cell; readonly floor: readonly Cell[];
  readonly target: readonly (readonly [number, number, number])[]; readonly bodies: readonly Body[]; readonly population: number;
  readonly reference_box: NativeBox; readonly reference_digest: string; readonly background: number; readonly empty: number; readonly border: number;
  readonly observed_marker_overlays?: readonly (readonly number[])[]; readonly observed_marker_patterns?: readonly (readonly (readonly number[])[])[] };
export interface PopulationPlacementIntent {
  readonly phase: 'select' | 'probe' | 'move'; readonly command: number; readonly cell: Cell;
  readonly expected: Cell | null; readonly slot: Cell | null; readonly ordered: boolean;
  readonly order: 'keep_access' | 'move_vacancy' | null; readonly retainsSlot: boolean; readonly support: boolean;
  readonly inquiry: { readonly stationary: Cell; readonly mask: number } | null;
  readonly emptySlots: readonly Cell[]; readonly candidates: readonly { cell: Cell; distance: number }[];
  readonly selectedDistance: number | null; readonly constrained: boolean; readonly active: boolean;
  readonly controls: number; readonly available: number; readonly changedNeighbors: readonly Cell[];
  readonly neighborEffectRef: string | null; readonly unknownMasks: readonly number[]; readonly stepsToSlot: number | null;
  readonly nextCommand: number | null;
  readonly nextPiece?: Cell;
  readonly unconfirmedColors?: readonly PlannedColor[];
  readonly witnessedColors?: readonly WitnessedColor[];
}
export interface PopulationPlacementReturn extends Readonly<Record<string, unknown>> {
  readonly schema: 'sic.population-placement.return.v1'; readonly beforeRef: string; readonly afterRef: string;
  readonly intent: PopulationPlacementIntent; readonly before: readonly Body[]; readonly after: readonly Body[] | null;
  readonly targets: readonly (readonly [number, number, number])[];
  readonly grid: { readonly pitch: number; readonly offset: Cell };
  readonly selection: { readonly cell: Cell; readonly samples: readonly { x: number; y: number; before: number; after: number }[] } | null;
  readonly completion?: { readonly level: number; readonly animationFrame?: number };
}
const key = (cell: Cell) => cell.join(',');
const equal = (left: Cell, right: Cell) => left[0] === right[0] && left[1] === right[1];
const distance = (left: Cell, right: Cell) => Math.abs(left[0] - right[0]) + Math.abs(left[1] - right[1]);
const at = ([row, column]: Cell) => site(column + 1, row + 1);
const piece = (cell: Cell, ink?: number) => noun('piece', { location: at(cell), ...(ink === undefined ? {} : { ink }) });
const slot = (cell: Cell, support = false) => support ? noun('position', { modifier: 'planned', location: at(cell) })
  : noun('slot', { modifier: 'reference', location: at(cell) });
const group = (cells: readonly Cell[]) => termList(...cells.map(cell => piece(cell)));

/** Name the exact reference cells whose planned neighbor response was left
 * unknown by assessPopulationSupport. This is a forecast, not a return. */
export function populationUnconfirmedColors(targets: PopulationClarityScene['target'], support: readonly Cell[], masks: readonly number[]) {
  const occupied = new Set([...targets.map(([row, col]) => referencePopulationCellKey([row, col])), ...support.map(referencePopulationCellKey)]);
  return targets.flatMap(([row, col, appearance]) => {
    const cell: Cell = [row, col];
    if (!masks.includes(referencePopulationNeighborhood(cell, occupied).local_direction_mask)) return [];
    const neighbors: Cell[] = [[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]]
      .filter((neighbor): neighbor is [number, number] => occupied.has(referencePopulationCellKey(neighbor)));
    return [{ cell, appearance, neighbors }];
  });
}

/** The current command and its future purpose are distinct, especially for Click. */
export function populationClarityChoice(intent: PopulationPlacementIntent, evidence: readonly string[]) {
  const why: Clause[] = [], expected: Clause[] = [];
  const plannedColors: (PlannedColor | WitnessedColor)[] = [...(intent.unconfirmedColors ?? []), ...(intent.witnessedColors ?? [])];
  const changesNeighborhood = (cell: Cell) => intent.phase !== 'select' && !!intent.expected
    && (distance(intent.cell, cell) <= 1 || distance(intent.expected, cell) <= 1);
  const explainsPlan = (target: PlannedColor) => intent.phase === 'select'
    ? [target.cell, ...target.neighbors].some(site => equal(intent.cell, site) || !!intent.slot && equal(intent.slot, site))
    : changesNeighborhood(target.cell);
  const arrivalColor = plannedColors.find(target => intent.expected && equal(intent.expected, target.cell));
  const matchesPlan = (target: PlannedColor) => target.projectedMask !== undefined && target.projectedMask ===
    referencePopulationNeighborhood(target.cell, new Set(target.neighbors.map(referencePopulationCellKey))).local_direction_mask;
  if (intent.phase === 'select') {
    if (intent.inquiry) why.push(action('require', { subject: noun('test', { of: noun('color', { of: piece(intent.inquiry.stationary) }) }),
      object: noun('movement', { of: piece(intent.cell) }) }));
    else if (intent.ordered && intent.slot) {
      if (!plannedColors.length && !intent.nextPiece) why.push(action('require', { subject: noun('order', { modifier: 'selected' }),
        object: noun('movement', { of: piece(intent.cell) }), destination: { preposition: 'toward', term: slot(intent.slot, intent.support) } }));
    }
    else {
      why.push(action('occupy', { subject: piece(intent.cell), object: noun('slot', { modifier: 'reference' }), negative: true }));
      if (intent.selectedDistance !== null) why.push(action('have', { subject: piece(intent.cell), object: noun('distance', { modifier: 'shortest' }),
        extent: count('cell', intent.selectedDistance), destination: { preposition: 'to', term: noun('slot', { modifier: 'empty' }) } }));
      const tied = intent.candidates.filter(candidate => candidate.distance === intent.selectedDistance);
      if (tied.length > 1) why.push(action('rank', { subject: noun('order', { modifier: 'observed' }), object: piece(intent.cell), state: 'first',
        destination: { preposition: 'among', term: count('piece', tied.length, undefined, 'tied') } }));
    }
    why.push(action('use', { subject: such('SIC'), object: input(intent.command), purpose: action('select', { object: piece(intent.cell),
      ...(intent.slot ? { purpose: action('prepare', { object: noun('movement'), destination: { preposition: 'toward', term: slot(intent.slot, intent.support) } }) } : {}) }) }));
    expected.push(check(action('appear', { subject: noun('mark', { modifier: 'selection' }), location: piece(intent.cell) })),
      check(action('stay', { subject: noun('piece', { modifier: 'all', plural: true }), destination: { preposition: 'in', term: noun('cell', { modifier: 'same', plural: true }) } }), 'that'));
  } else if (!intent.expected) {
    why.push(action('need', { subject: noun('route'), object: noun('displacement', { modifier: 'measured' }) }),
      action('use', { subject: such('SIC'), object: input(intent.command), purpose: action('identify', { object: noun('response', { of: piece(intent.cell) }) }) }));
    expected.push(check(action('move', { subject: piece(intent.cell) })),
      action('compare', { object: noun('position', { of: piece(intent.cell) }) }),
      action('compare', { object: noun('color', { of: piece(intent.cell) }) }),
      action('compare', { object: noun('color', { of: noun('neighbor', { plural: true }) }) }));
  } else {
    if (intent.phase === 'probe' && !intent.active) why.push(action('need', { subject: noun('movement'), object: noun('selection', { modifier: 'verified' }) }));
    why.push(action('move', { subject: input(intent.command), object: piece(intent.cell), destination: { preposition: 'to', term: at(intent.expected) }, tense: 'should' }));
    if (intent.slot) why.push(intent.support
      ? action('prepare', { subject: noun('placement', { location: at(intent.slot) }), object: noun('color', { modifier: 'matching', plural: true }),
        instrument: noun('arrangement', { of: noun('neighbor', { plural: true }) }), tense: 'may' })
      : action('require', { subject: noun('reference'),
        object: piece(intent.slot, arrivalColor && equal(intent.slot, arrivalColor.cell) ? arrivalColor.appearance : undefined) }));
    if (intent.inquiry) why.push(action('remain', { subject: noun('color', { of: piece(intent.inquiry.stationary) }), state: 'unconfirmed',
      destination: { preposition: 'after', term: noun('arrangement', { modifier: 'new' }) } }));
    expected.push(check(action('reach', { subject: piece(intent.cell), object: at(intent.expected) })),
      action('compare', { object: noun('color', { of: piece(intent.expected) }),
        ...(arrivalColor && matchesPlan(arrivalColor) ? { destination: { preposition: 'with' as const, term: color(arrivalColor.appearance) } } : {}) }),
      intent.inquiry ? action('compare', { object: noun('color', { of: piece(intent.inquiry.stationary) }) })
        : action('compare', { object: noun('color', { of: noun('neighbor', { modifier: 'stationary', plural: true }) }) }));
  }
  if (intent.ordered && intent.slot && intent.nextPiece) why.push(action('free', { subject: noun('move'), tense: 'should',
    object: noun('cell', { location: at(intent.cell) }), destination: { preposition: 'for', term: piece(intent.nextPiece) } }));
  else if (intent.ordered && intent.slot) why.push(intent.order === 'move_vacancy'
    ? action('free', { subject: noun('route', { modifier: 'selected' }), object: noun('cell', { plural: true }), purpose: action('prepare', { object: noun('placement', { modifier: 'next', plural: true }) }) })
    : action('preserve', { subject: noun('order', { modifier: 'selected' }), object: noun('access'), destination: { preposition: 'to', term: count('slot', intent.emptySlots.length, undefined, 'remaining') } }));
  else if (intent.slot && intent.expected) why.push(action('preserve', { subject: noun('assignment', { modifier: intent.retainsSlot ? 'earlier' : 'selected' }),
    object: noun('destination', { modifier: 'distinct' }), destination: { preposition: 'for', term: noun('piece', { article: 'each' }) } }),
    action('reach', { subject: noun('piece', { article: 'each' }), object: noun('destination', { article: 'its', modifier: 'assigned' }), tense: 'can' }));
  if (intent.constrained && intent.slot && !intent.support) why.push(action('cross', { subject: noun('entry', { article: 'each', of: slot(intent.slot, intent.support) }),
    object: noun('slot', { modifier: 'other', plural: true, of: noun('reference') }) }));
  if (intent.stepsToSlot !== null && intent.stepsToSlot > 0) why.push(action('require', { subject: noun('route'), object: count('move', intent.stepsToSlot, undefined, 'remaining'),
    ...(intent.nextPiece && intent.phase === 'select' ? {} : { purpose: action('reach', { object: intent.slot ? slot(intent.slot, intent.support) : noun('slot') }) }) }));
  // A prefix can contain many steps after one observed color change. Avoid
  // repeating its whole list while a different piece is still approaching.
  if (intent.changedNeighbors.length && intent.neighborEffectRef && (!plannedColors.length
    || (intent.phase === 'select' && plannedColors.some(explainsPlan)) || intent.changedNeighbors.some(changesNeighborhood))) {
    // Keep the earlier changed cells and their source in facts. Do not read
    // out a second list when the sourced plan below names the actual sites.
    const namedPlan = evidence.includes(intent.neighborEffectRef) && plannedColors.some(target =>
      explainsPlan(target) && target.neighbors.length > 0 && ('evidenceRef' in target
        ? evidence.includes(target.evidenceRef)
        : intent.unknownMasks.includes(referencePopulationNeighborhood(target.cell, new Set(target.neighbors.map(referencePopulationCellKey))).local_direction_mask)));
    if (!namedPlan) why.push(action('change', { subject: noun('return', { modifier: 'earlier', evidenceActionRef: intent.neighborEffectRef }),
      object: noun('color', { of: group(intent.changedNeighbors) }), tense: 'past' }));
    if (!plannedColors.length || intent.phase !== 'select') expected.push(action('compare', { object: noun('color', { modifier: 'returned', plural: true }), destination: { preposition: 'with', term: noun('reference') } }));
  }
  // State the open question when selecting a leg and when the current step
  // can affect it. Old changedNeighbors describe a prior return, not this move.
  for (const target of plannedColors) {
    if (!explainsPlan(target)) continue;
    if (arrivalColor !== target || !intent.slot || !equal(intent.slot, target.cell) || intent.support)
      why.push(action('require', { subject: noun('reference'), object: piece(target.cell, target.appearance) }));
    const neighbors = target.neighbors.length ? noun('neighbor', { modifier: 'planned', plural: true, location: termList(...target.neighbors.map(at)) }) : count('neighbor', 0);
    if ('evidenceRef' in target) {
      why.push(action('require', { subject: noun('plan'), object: target.neighbors.length
        ? noun('neighbor', { plural: true, location: termList(...target.neighbors.map(at)) }) : neighbors }));
      why.push(action('show', { subject: noun('return', { modifier: 'earlier', evidenceActionRef: target.evidenceRef }),
        object: color(target.appearance), tense: 'past',
        destination: { preposition: 'for', term: noun('arrangement', { article: 'this' }) } }));
    } else {
      why.push(action('remain', { subject: noun('response', { modifier: 'predicted' }), state: 'unconfirmed',
        destination: { preposition: 'with', term: neighbors } }));
    }
    if (changesNeighborhood(target.cell) && arrivalColor !== target && !equal(intent.cell, target.cell)
      && !intent.emptySlots.some(cell => equal(cell, target.cell))) {
      expected.push(action('compare', { object: noun('color', { of: piece(target.cell) }),
        ...(matchesPlan(target) ? { destination: { preposition: 'with' as const, term: color(target.appearance) } } : {}) }));
    }
  }
  if (!intent.unconfirmedColors?.length && intent.unknownMasks.length)
    why.push(action('remain', { subject: count('arrangement', intent.unknownMasks.length, undefined, 'neighboring'), state: 'unconfirmed' }));
  return choiceRationale('population-placement.selected-piece-motion-and-neighbor-color.v1', sentences(...why), { ...intent }, evidence, { expected: sentences(...expected) });
}

const raster = (rows: NativeRows) => rows.length > 0 && !!rows[0]?.length
  && rows.every(row => row.length === rows[0]!.length && row.every(Number.isSafeInteger));
const boxFits = (rows: NativeRows, [l, t, r, b]: NativeBox) => [l, t, r, b].every(Number.isSafeInteger)
  && l >= 0 && t >= 0 && l <= r && t <= b && b < rows.length && r < rows[0]!.length;
function sceneIn(scene: PopulationClarityScene, rows: NativeRows): PopulationClarityScene | null {
  if (!raster(rows) || !Number.isSafeInteger(scene.q) || scene.q < 2 || !boxFits(rows, scene.reference_box)
    || scene.floor.some(([y, x]) => !boxFits(rows, [scene.offset[1] + x * scene.q, scene.offset[0] + y * scene.q,
      scene.offset[1] + x * scene.q + scene.q - 2, scene.offset[0] + y * scene.q + scene.q - 2]))) return null;
  return measureReferencePopulation(rows, scene) as PopulationClarityScene | null;
}

/** The caller supplies only the selection actually recognized by its existing
 * marker reader. A position or color promise cannot stand in for the raster. */
export function measurePopulationPlacementReturn(intent: PopulationPlacementIntent, scene: PopulationClarityScene,
  first: NativeRows, second: NativeRows | null, beforeRef: string, afterRef: string, selected: Cell | null = null,
  completion?: PopulationPlacementReturn['completion']): PopulationPlacementReturn | undefined {
  const before = sceneIn(scene, first), after = second && sceneIn(scene, second);
  if (!before) return;
  let selection: PopulationPlacementReturn['selection'] = null;
  if (intent.phase === 'select' && selected && equal(selected, intent.cell) && after
    && before.bodies.length === after.bodies.length && before.bodies.every(body => after.bodies.some(peer => equal(body.cell, peer.cell)))) {
    const [row, col] = selected, x = scene.offset[1] + col * scene.q, y = scene.offset[0] + row * scene.q;
    const samples: { x: number; y: number; before: number; after: number }[] = [];
    for (let dy = 0; dy < scene.q - 1; dy++) for (let dx = 0; dx < scene.q - 1; dx++) {
      const prior = first[y + dy]![x + dx]!, returned = second![y + dy]![x + dx]!;
      if (prior !== returned) samples.push({ x: x + dx, y: y + dy, before: prior, after: returned });
    }
    if (samples.length && samples.length * 2 < (scene.q - 1) ** 2) selection = { cell: selected, samples };
  }
  return { schema: 'sic.population-placement.return.v1', beforeRef, afterRef, intent: structuredClone(intent),
    before: before.bodies, after: after?.bodies ?? null, targets: scene.target, grid: { pitch: scene.q, offset: scene.offset }, selection,
    ...(completion ? { completion } : {}) };
}

/** Every cell named by the return must fit in its proof, including all
 * stationary neighbors and pre-completion pieces outside the reference. */
export function populationPlacementReturnFocus(value: PopulationPlacementReturn): NativeBoardFocus[] {
  const { before, after, intent, completion, grid } = value;
  if (!after) return [];
  const selected = new Map<string, { cell: Cell; label: string }>();
  const add = (cell: Cell, label: string) => selected.set(key(cell), { cell, label });
  if (intent.phase === 'select' || completion) {
    before.forEach(body => add(body.cell, 'Piece before'));
    after.forEach(body => add(body.cell, 'Piece after'));
  } else {
    add(intent.cell, 'Piece before the move');
    const added = after.filter(body => !before.some(peer => equal(body.cell, peer.cell)));
    added.forEach(body => add(body.cell, 'Piece after the move'));
    before.forEach(body => {
      const peer = after.find(peer => equal(peer.cell, body.cell));
      if (peer && peer.appearance !== body.appearance) add(body.cell, 'Stationary piece changed color');
    });
  }
  return [...selected.values()].map(({ cell: [row, col], label }) => ({ label: `${label} at row ${row + 1}, column ${col + 1}`,
    box: [grid.offset[1] + col * grid.pitch, grid.offset[0] + row * grid.pitch,
      grid.offset[1] + col * grid.pitch + grid.pitch - 2, grid.offset[0] + row * grid.pitch + grid.pitch - 2] as NativeBox }));
}

const object = (value: unknown): value is Record<string, any> => !!value && typeof value === 'object' && !Array.isArray(value);
const integer = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
const cell = (value: unknown): value is Cell => Array.isArray(value) && value.length === 2 && value.every(integer);
const cells = (value: unknown): value is Cell[] => Array.isArray(value) && value.every(cell) && new Set(value.map(key)).size === value.length;
const bodies = (value: unknown): value is Body[] => Array.isArray(value) && value.length > 0
  && value.every(body => object(body) && cell(body.cell) && integer(body.appearance))
  && new Set(value.map(body => key(body.cell))).size === value.length;
export function readPopulationPlacementReturn(value: unknown, beforeRef: string, afterRef: string): PopulationPlacementReturn | undefined {
  if (!object(value) || value.schema !== 'sic.population-placement.return.v1' || value.beforeRef !== beforeRef || value.afterRef !== afterRef || !object(value.intent)) return;
  const i = value.intent;
  if (!['select', 'probe', 'move'].includes(i.phase) || !integer(i.command) || i.command < 1 || i.command > 6
    || (i.phase === 'select') !== (i.command === 6) || !cell(i.cell) || i.expected !== null && !cell(i.expected) || i.slot !== null && !cell(i.slot)
    || ![null, 'keep_access', 'move_vacancy'].includes(i.order) || !['ordered', 'retainsSlot', 'support', 'constrained', 'active'].every(k => typeof i[k] === 'boolean')
    || !cells(i.emptySlots) || !Array.isArray(i.candidates) || i.candidates.some((candidate: any) => !object(candidate) || !cell(candidate.cell) || !integer(candidate.distance))
    || i.selectedDistance !== null && !integer(i.selectedDistance) || !integer(i.controls) || !integer(i.available)
    || !cells(i.changedNeighbors) || i.neighborEffectRef !== null && typeof i.neighborEffectRef !== 'string'
    || !Array.isArray(i.unknownMasks) || !i.unknownMasks.every(integer) || i.stepsToSlot !== null && !integer(i.stepsToSlot)
    || i.nextCommand !== null && (!integer(i.nextCommand) || i.nextCommand < 1 || i.nextCommand > 6)
    || i.inquiry !== null && (!object(i.inquiry) || !cell(i.inquiry.stationary) || !integer(i.inquiry.mask))) return;
  if (i.unconfirmedColors !== undefined && (!Array.isArray(i.unconfirmedColors) || i.unconfirmedColors.some((unknown: any) => !object(unknown)
    || !cell(unknown.cell) || !integer(unknown.appearance) || !cells(unknown.neighbors)
    || unknown.projectedMask !== undefined && (!integer(unknown.projectedMask) || unknown.projectedMask > 15)
    || unknown.neighbors.some((neighbor: Cell) => distance(unknown.cell, neighbor) !== 1)))) return;
  if (i.witnessedColors !== undefined && (!Array.isArray(i.witnessedColors) || i.witnessedColors.some((known: any) => !object(known)
    || !cell(known.cell) || !integer(known.appearance) || !cells(known.neighbors) || !integer(known.mask)
    || known.projectedMask !== undefined && (!integer(known.projectedMask) || known.projectedMask > 15)
    || typeof known.evidenceRef !== 'string' || !known.evidenceRef || known.evidenceRef === afterRef
    || known.neighbors.some((neighbor: Cell) => distance(known.cell, neighbor) !== 1)
    || referencePopulationNeighborhood(known.cell, new Set(known.neighbors.map(referencePopulationCellKey))).local_direction_mask !== known.mask
    || i.unknownMasks.includes(known.mask)))) return;
  if (!object(value.grid) || !integer(value.grid.pitch) || value.grid.pitch < 2 || !cell(value.grid.offset)
    || !bodies(value.before) || !value.before.some(body => equal(body.cell, i.cell))
    || value.after !== null && (!bodies(value.after) || value.after.length !== value.before.length)
    || !Array.isArray(value.targets) || !value.targets.length || value.targets.some((target: any) => !Array.isArray(target) || target.length !== 3 || !target.every(integer))
    || new Set(value.targets.map((target: number[]) => key([target[0]!, target[1]!]))).size !== value.targets.length) return;
  if (i.witnessedColors?.some((known: WitnessedColor) => !value.targets.some(([row, col, ink]: [number, number, number]) =>
    known.cell[0] === row && known.cell[1] === col && known.appearance === ink))) return;
  if (i.nextPiece !== undefined && (!cell(i.nextPiece) || !i.ordered || !i.slot || equal(i.cell, i.nextPiece)
    || !value.before.some(body => equal(body.cell, i.nextPiece)) || value.before.some(body => equal(body.cell, i.slot))
    || distance(i.cell, i.slot) !== 1 || (i.phase === 'select' ? i.order !== 'move_vacancy' : !i.expected || !equal(i.expected, i.slot)))) return;
  if (value.selection !== null && (!object(value.selection) || i.phase !== 'select' || !cell(value.selection.cell)
    || !equal(value.selection.cell, i.cell) || !value.after || !value.before.every(body => value.after.some((peer: Body) => equal(body.cell, peer.cell)))
    || !Array.isArray(value.selection.samples) || !value.selection.samples.length || value.selection.samples.length * 2 >= (value.grid.pitch - 1) ** 2
    || new Set(value.selection.samples.map((sample: any) => [sample.x, sample.y].join(','))).size !== value.selection.samples.length
    || value.selection.samples.some((s: any) => !object(s) || ![s.x, s.y, s.before, s.after].every(integer) || s.before === s.after
      || s.x < value.grid.offset[1] + i.cell[1] * value.grid.pitch || s.x > value.grid.offset[1] + i.cell[1] * value.grid.pitch + value.grid.pitch - 2
      || s.y < value.grid.offset[0] + i.cell[0] * value.grid.pitch || s.y > value.grid.offset[0] + i.cell[0] * value.grid.pitch + value.grid.pitch - 2))) return;
  if (value.completion !== undefined && (!object(value.completion) || !integer(value.completion.level) || value.completion.level < 1
    || value.completion.animationFrame !== undefined && (!integer(value.completion.animationFrame) || value.completion.animationFrame < 1 || !value.after))) return;
  return structuredClone(value) as PopulationPlacementReturn;
}

export function composePopulationPlacementReturn(value: PopulationPlacementReturn): Clause {
  const { before, after, intent, selection, targets, completion } = value, clauses: Clause[] = [];
  if (completion?.animationFrame) clauses.push(action('compare', { object: reference('frame', completion.animationFrame),
    destination: { preposition: 'with', term: noun('board', { modifier: 'earlier' }) } }));
  if (!after) clauses.push(action('remain', { subject: noun('arrangement', { modifier: 'returned' }), state: 'unconfirmed' }));
  else if (intent.phase === 'select') {
    if (selection) clauses.push(action('appear', { subject: noun('mark', { modifier: 'selection' }), location: piece(selection.cell), tense: 'past' }),
      action('stay', { subject: count('piece', before.length, before.length), destination: { preposition: 'in', term: noun('cell', { modifier: 'same', plural: true }) }, tense: 'past' }),
      action('use', { subject: such('SIC'), object: intent.nextCommand ? input(intent.nextCommand) : noun('direction', { article: 'a' }),
        purpose: action('test', { object: noun('movement', { of: piece(selection.cell) }) }), tense: 'can' }));
    else clauses.push(action('remain', { subject: noun('selection', { of: piece(intent.cell) }), state: 'unconfirmed' }));
  } else {
    const gone = before.filter(body => !after.some(peer => equal(body.cell, peer.cell)));
    const added = after.filter(body => !before.some(peer => equal(body.cell, peer.cell)));
    const moved = gone.length === 1 && added.length === 1 && equal(gone[0]!.cell, intent.cell)
      && distance(gone[0]!.cell, added[0]!.cell) === 1;
    const destination = moved ? added[0]!.cell : null;
    if (destination) clauses.push(action('move', { subject: noun('piece', { ink: gone[0]!.appearance }), origin: at(intent.cell), destination: { preposition: 'to', term: at(destination) }, tense: 'past' }));
    else if (!gone.length && !added.length) clauses.push(action('stay', { subject: piece(intent.cell), destination: { preposition: 'in', term: noun('cell', { modifier: 'same' }) }, tense: 'past' }));
    else clauses.push(action('remain', { subject: noun('movement', { modifier: 'expected' }), state: 'unconfirmed' }));
    const movingColorChanged = !!destination && gone[0]!.appearance !== added[0]!.appearance;
    if (movingColorChanged) clauses.push(action('change', { subject: noun('color', { of: noun('piece', { modifier: 'moving', location: at(destination!) }) }),
      origin: color(gone[0]!.appearance), destination: { preposition: 'to', term: color(added[0]!.appearance) }, tense: 'past' }));
    const changed = before.flatMap(body => {
      const peer = after.find(peer => equal(body.cell, peer.cell));
      return peer && peer.appearance !== body.appearance && (distance(body.cell, intent.cell) === 1 || destination && distance(body.cell, destination) === 1)
        ? [{ before: body, after: peer }] : [];
    });
    for (const change of changed) clauses.push(relate('while', action('stay', { subject: piece(change.before.cell), destination: { preposition: 'in', term: noun('cell', { modifier: 'same' }) }, tense: 'past' }),
      action('change', { subject: noun('color', { article: 'its' }), origin: color(change.before.appearance), destination: { preposition: 'to', term: color(change.after.appearance) }, tense: 'past' })));
    if (!completion) {
      if (!destination || intent.expected && !equal(destination, intent.expected)) clauses.push(action('verify', { subject: such('SIC'), object: noun('displacement', { modifier: 'predicted' }), tense: 'must' }));
      else if (changed.length || movingColorChanged) clauses.push(action('compare', { subject: such('SIC'), object: noun('color', { modifier: 'returned', plural: true }),
        destination: { preposition: 'with', term: noun('reference') }, tense: 'must', purpose: action('prepare', { object: noun('placement', { modifier: 'remaining', plural: true }) }) }));
      else clauses.push(action('use', { subject: such('SIC'), object: noun('displacement', { modifier: 'measured' }), tense: 'can', purpose: action('prepare', { object: noun('placement', { modifier: 'next' }) }) }));
    }
    if (destination && intent.slot && equal(destination, intent.slot)) clauses.push(action('occupy', { subject: noun('piece', { modifier: 'moving' }),
      object: slot(intent.slot, intent.support || !targets.some(([row, col]) => equal([row, col], intent.slot!))) }));
  }
  if (completion) {
    const matched = after && targets.every(([r, c, ink]) => after.some(body => equal(body.cell, [r, c]) && body.appearance === ink));
    clauses.push(matched ? action('have', { subject: count('position', targets.length, targets.length, 'reference'),
      object: noun('piece', { modifier: 'matching', plural: true }), destination: { preposition: 'in', term: noun('frame', { modifier: 'same' }) } })
      : action('remain', { subject: noun('match', { of: noun('color', { modifier: 'required', plural: true }) }), state: 'unconfirmed' }));
    clauses.push(action('complete', { subject: such('SIC'), object: reference('level', completion.level), tense: 'past' }));
  }
  return sentences(...clauses);
}
