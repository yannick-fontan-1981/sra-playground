import type { ChartEdge, ChartPoint, MeasuredChart } from '../logos-engine/v6-chart-navigation-geometry.ts';
import type { NativeBox, NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { choiceRationale } from './choice-rationale.ts';
import type { ChartChoiceFacts } from './choice-progress-rationales.ts';
import { readChartContinuationReturn, composeChartContinuationReturn, type ChartContinuationReturn } from './chart-route-continuation-explanation.ts';
import { action, check, color, compareTerms, count, input, noun, reference, relate, sentences, site, such, termList,
  type Clause } from './reasoning-english.ts';

export interface ChartRouteChoiceFacts extends ChartChoiceFacts {
  readonly positionKnowledge: 'initial' | 'marked' | 'inferred';
  readonly routes: readonly (readonly ChartEdge[])[];
}
const pixel = (point: ChartPoint) => site(point[0] + 1, point[1] + 1, 'pixel');
const same = (a: ChartPoint, b: ChartPoint) => a[0] === b[0] && a[1] === b[1];
const command = (name: string) => input(Number(name.slice(6)));
const mark = (point: ChartPoint, ink: number) => noun('mark', { ink, location: pixel(point) });
const room = (point: ChartPoint) => noun('room', { location: pixel(point) });
const rooms = (points: readonly ChartPoint[]) => termList(...points.map(room));

/** Compose from the values used to select the route, before its return exists. */
export function chartRouteExplanation(facts: ChartRouteChoiceFacts, evidence: readonly string[]) {
  const target = mark(facts.target, facts.targetInk), selected = command(facts.input);
  const route = noun('route', { modifier: 'shortest', of: count('move', facts.distance) });
  const why: Clause[] = [];
  if (facts.prerequisite) {
    why.push(action('match', { subject: noun('color', { of: target }),
      object: noun('color', { of: noun('connection', { modifier: 'unverified' }) }) }),
    action('contain', { subject: noun('slot', { modifier: 'visible', plural: true }), object: color(facts.targetInk), negative: true }),
    action('begin', { subject: selected, object: route, destination: { preposition: 'toward', term: target },
      purpose: action('test', { object: noun('mark', { modifier: 'matching' }),
        destination: { preposition: 'before', term: noun('destination') } }) }));
  } else {
    const origin = facts.positions.length === 1
      ? noun('room', { modifier: facts.positionKnowledge, location: pixel(facts.positions[0]!) })
      : count('room', facts.positions.length, undefined, 'possible');
    if (facts.positions.length > 1) why.push(action('agree', { subject: origin, destination: { preposition: 'on', term: selected } }));
    if (facts.positions.length > 1 && facts.landingOptions < facts.positions.length) {
      for (const branch of facts.routes) if (branch[0]) why.push(branch.length === 1 && same(branch[0].to, facts.target)
        ? action('reach', { subject: noun('move', { modifier: 'current' }), object: target, tense: 'can',
          origin: noun('room', { modifier: 'possible', location: pixel(branch[0].from) }) })
        : action('begin', { subject: selected, object: noun('route', { modifier: 'shortest', of: count('move', branch.length) }),
          origin: noun('room', { modifier: 'possible', location: pixel(branch[0].from) }), destination: { preposition: 'toward', term: target } }));
    } else why.push(facts.landingOptions === facts.positions.length
      ? action('predict', { subject: noun('map'), content: action('reach', { subject: selected, object: target, origin, tense: 'would' }) })
      : action('begin', { subject: selected, object: route, origin, destination: { preposition: 'toward', term: target } }));
    why.push(action('match', { subject: target, object: noun('mark', { modifier: 'initial' }) }));
  }
  const alternative = facts.offers.find(offer => offer.prerequisite === facts.prerequisite && !same(offer.target, facts.target));
  if (alternative) why.push(facts.distance === alternative.distance
    ? action('use', { subject: noun('tie'), object: noun('order', { of: noun('scan') }) })
    : relate('so', compareTerms(count('move', facts.distance, undefined, 'worst-case'), 'is less than', count('move', alternative.distance, undefined, 'worst-case')),
      action('rank', { subject: target, state: 'first', destination: { preposition: 'among', term: noun('candidate', { modifier: 'eligible', plural: true }) } })));
  const expected: Clause[] = [];
  if (facts.provisional) expected.push(check(action('cross', { subject: selected, object: noun('connection', { modifier: 'unconfirmed' }) })));
  if (facts.prerequisite) {
    if (facts.distance > 1) expected.push(check(action('confirm', { subject: noun('positionCue', { modifier: 'visible', article: 'a' }),
      object: noun('room', { modifier: 'next' }), destination: { preposition: 'on', term: noun('map') } })));
    expected.push(facts.distance === 1
      ? check(action('appear', { subject: color(facts.targetInk), destination: { preposition: 'in', term: noun('slot', { modifier: 'visible', article: 'a' }) } }))
      : action('contain', { subject: noun('slot', { modifier: 'visible', article: 'a' }), object: color(facts.targetInk), tense: 'should',
        destination: { preposition: 'after', term: noun('arrival', { modifier: 'planned', location: target }) } }));
  } else if (facts.landingOptions) {
    if (facts.landingOptions < facts.positions.length) expected.push(action('predict', { subject: noun('map'),
      object: noun('arrival', { location: target }), origin: rooms(facts.routes.filter(route => route[0] && same(route[0].to, facts.target)).map(route => route[0]!.from)) }));
    expected.push(check(action('record', { subject: noun('game'), object: such('level completion') })),
      check(action('confirm', { subject: noun('positionCue', { modifier: 'visible', article: 'a' }), object: noun('landing', { location: target }) })));
  } else expected.push(action('compare', { object: noun('room', { modifier: 'returned' }),
    destination: { preposition: 'with', term: noun('connection', { modifier: 'next', of: noun('map') }) } }),
  check(action('confirm', { subject: noun('positionCue', { modifier: 'visible', article: 'a' }), object: noun('room', { modifier: 'predicted' }) })));
  return choiceRationale(facts.prerequisite ? 'chart.test_missing_link_color'
    : facts.provisional ? 'chart.test_suggested_connection' : 'chart.shared_shortest_direction', sentences(...why), { ...facts }, evidence,
  { expected: sentences(...expected) });
}

interface ReturnBase {
  readonly [key: string]: unknown;
  readonly schema: 'sic.chart-route-return.v1'; readonly beforeRef: string; readonly afterRef: string; readonly input: string;
}
export interface ChartSlotGain extends ReturnBase {
  readonly kind: 'slot_gain'; readonly ink: number; readonly marker: ChartPoint;
  readonly width: number; readonly height: number;
  readonly slots: readonly { readonly box: NativeBox; readonly before: readonly number[]; readonly after: readonly number[] }[];
  readonly beforeInventory: readonly number[]; readonly afterInventory: readonly number[];
  readonly matchingLinks: readonly { readonly from: ChartPoint; readonly to: ChartPoint }[];
  readonly intermediatePositionUnconfirmed: boolean;
}
export interface ChartUnlocatedRoom extends ReturnBase {
  readonly kind: 'unlocated_room'; readonly width: number; readonly height: number; readonly fieldBottom: number;
  readonly largestChange: { readonly box: NativeBox; readonly pixels: number };
  readonly predictedRooms: readonly ChartPoint[]; readonly unregisteredMark: boolean;
}
export interface ChartCompletion extends ReturnBase {
  readonly kind: 'completion'; readonly completedLevel: number; readonly beforeCompleted: number; readonly afterCompleted: number;
  readonly target: ChartPoint; readonly targetInk: number;
  readonly finishingOrigins: readonly ChartPoint[]; readonly possibleOrigins: readonly ChartPoint[];
  readonly alternatingViews: boolean; readonly landingConfirmed: false;
}
export type ChartRouteReturn = ChartSlotGain | ChartUnlocatedRoom | ChartCompletion | ChartContinuationReturn;
const base = (before: NativeObservation, after: NativeObservation, input: string) => ({
  schema: 'sic.chart-route-return.v1' as const, beforeRef: before.observation_ref, afterRef: after.observation_ref, input,
});
const integer = (v: unknown): v is number => Number.isSafeInteger(v) && Number(v) >= 0;
const point = (v: unknown): v is ChartPoint => Array.isArray(v) && v.length === 2 && v.every(integer);
const box = (v: unknown): v is NativeBox => Array.isArray(v) && v.length === 4 && v.every(integer) && v[0]! <= v[2]! && v[1]! <= v[3]!;
const inks = (v: unknown): v is readonly number[] => Array.isArray(v) && v.every(integer) && new Set(v).size === v.length;
const raster = (rows: NativeRows) => Array.isArray(rows) && rows.length > 0 && Array.isArray(rows[0]) && rows[0].length > 0
  && rows.every(row => Array.isArray(row) && row.length === rows[0]!.length && row.every(integer));
const fits = (bounds: NativeBox, width: number, height: number) => box(bounds) && bounds[2] < width && bounds[3] < height;
const sameBoard = (before: NativeObservation, after: NativeObservation) => before.level_epoch === after.level_epoch
  && before.state === after.state && before.levels_completed === after.levels_completed;
function slotColors(rows: NativeRows, bounds: NativeBox, background: number, edge: number) {
  const found = new Set<number>(), [l, t, r, b] = bounds;
  for (let y = t + 1; y < b; y++) for (let x = l + 1; x < r; x++) {
    const value = rows[y]![x]!;
    if (value !== background && value !== edge) found.add(value);
  }
  return [...found].sort((a, b) => a - b);
}

/** A counter transition, absent raster or displaced slot layout is not a pickup witness. */
export function measureChartSlotGain(args: { before: NativeObservation; after: NativeObservation; input: string;
  first: NativeRows; second: NativeRows; sourceChart: MeasuredChart; returnedChart: MeasuredChart;
  marker: ChartPoint; ink: number; intermediatePositionUnconfirmed: boolean }): ChartSlotGain | undefined {
  const { before, after, first, second, sourceChart, returnedChart, marker, ink } = args;
  if (!sameBoard(before, after) || !raster(first) || !raster(second)
    || first.length !== second.length || first[0]!.length !== second[0]!.length || !point(marker) || !integer(ink)
    || !sourceChart.nodes.some(node => same(node.center, marker) && node.inside === ink)
    || sourceChart.slot_background !== returnedChart.slot_background || sourceChart.slots.length !== returnedChart.slots.length) return;
  const width = second[0]!.length, height = second.length;
  if (!sourceChart.slots.every(slot => fits(slot.bbox, width, height) && returnedChart.slots.some(other =>
    other.edge === slot.edge && other.bbox.every((v, i) => v === slot.bbox[i])))) return;
  const measured = sourceChart.slots.map(slot => ({ box: slot.bbox,
    before: slotColors(first, slot.bbox, sourceChart.slot_background, slot.edge),
    after: slotColors(second, slot.bbox, sourceChart.slot_background, slot.edge) }));
  const beforeInventory = [...new Set(measured.flatMap(slot => slot.before))].sort((a, b) => a - b);
  const afterInventory = [...new Set(measured.flatMap(slot => slot.after))].sort((a, b) => a - b);
  if (beforeInventory.includes(ink) || !afterInventory.includes(ink)) return;
  const slots = measured.filter(slot => !slot.before.includes(ink) && slot.after.includes(ink));
  const unique = new Map<string, { from: ChartPoint; to: ChartPoint }>();
  for (const edge of sourceChart.links.filter(edge => edge.annotation === ink)) {
    const key = [JSON.stringify(edge.from), JSON.stringify(edge.to)].sort().join('|');
    if (!unique.has(key)) unique.set(key, { from: edge.from, to: edge.to });
  }
  if (!unique.size || !slots.length) return;
  return { ...base(before, after, args.input), kind: 'slot_gain', ink, marker, width, height, slots,
    beforeInventory, afterInventory, matchingLinks: [...unique.values()], intermediatePositionUnconfirmed: args.intermediatePositionUnconfirmed };
}

export function measureChartRoomChange(args: { before: NativeObservation; after: NativeObservation; input: string;
  first: NativeRows; second: NativeRows; fieldBottom: number; predictedRooms: readonly ChartPoint[]; unregisteredMark: boolean }): ChartUnlocatedRoom | undefined {
  const { before, after, first, second, fieldBottom } = args;
  if (!sameBoard(before, after) || !raster(first) || !raster(second) || first.length !== second.length
    || first[0]!.length !== second[0]!.length || !integer(fieldBottom) || fieldBottom < 1 || fieldBottom > first.length
    || !args.predictedRooms.length || !args.predictedRooms.every(point)) return;
  const width = first[0]!.length, height = first.length;
  const largestChange = measureChangedRegions(first, second, [], [0, 0, width - 1, fieldBottom - 1]).regions[0];
  if (!largestChange) return;
  return { ...base(before, after, args.input), kind: 'unlocated_room', width, height, fieldBottom, largestChange,
    predictedRooms: args.predictedRooms, unregisteredMark: args.unregisteredMark };
}

/** The official counter answers the completion question; it does not locate the landing. */
export function measureChartCompletion(args: { before: NativeObservation; after: NativeObservation; input: string;
  target: ChartPoint; targetInk: number; edges: readonly ChartEdge[]; alternatingViews: boolean }): ChartCompletion | undefined {
  const { before, after, target, targetInk, edges } = args;
  if (!integer(before.level_epoch) || before.level_epoch < 1 || !integer(before.levels_completed)
    || after.levels_completed !== before.levels_completed + 1 || !point(target) || !integer(targetInk)
    || !edges.length || !edges.every(edge => point(edge.from) && point(edge.to))) return;
  const finishingOrigins = edges.filter(edge => same(edge.to, target)).map(edge => edge.from);
  if (!finishingOrigins.length) return;
  return { ...base(before, after, args.input), kind: 'completion', completedLevel: before.level_epoch,
    beforeCompleted: before.levels_completed, afterCompleted: after.levels_completed, target, targetInk,
    finishingOrigins, possibleOrigins: edges.map(edge => edge.from), alternatingViews: args.alternatingViews, landingConfirmed: false };
}

/** Admission is local to this typed family; no renderer or white/orange policy is changed. */
export function readChartRouteReturn(value: unknown, beforeRef: string, afterRef: string): ChartRouteReturn | undefined {
  if (!value || typeof value !== 'object') return;
  const f = value as ChartRouteReturn;
  if (f.kind === 'slot_consumption' || f.kind === 'unchanged_room' || f.kind === 'registered_chart')
    return readChartContinuationReturn(f, beforeRef, afterRef);
  if (f.schema !== 'sic.chart-route-return.v1' || f.beforeRef !== beforeRef || f.afterRef !== afterRef
    || !/^ACTION[1-4]$/.test(f.input)) return;
  if (f.kind === 'completion') {
    if (!integer(f.completedLevel) || f.completedLevel < 1 || !integer(f.beforeCompleted) || f.afterCompleted !== f.beforeCompleted + 1
      || !point(f.target) || !integer(f.targetInk) || !Array.isArray(f.possibleOrigins) || !f.possibleOrigins.length || !f.possibleOrigins.every(point)
      || !Array.isArray(f.finishingOrigins) || !f.finishingOrigins.length || !f.finishingOrigins.every(origin => point(origin) && f.possibleOrigins.some(p => same(p, origin)))
      || typeof f.alternatingViews !== 'boolean' || f.landingConfirmed !== false) return;
  } else {
    if (!integer(f.width) || f.width < 1 || !integer(f.height) || f.height < 1) return;
    if (f.kind === 'slot_gain') {
      if (!point(f.marker) || !integer(f.ink) || typeof f.intermediatePositionUnconfirmed !== 'boolean'
        || !inks(f.beforeInventory) || !inks(f.afterInventory) || f.beforeInventory.includes(f.ink) || !f.afterInventory.includes(f.ink)
        || !Array.isArray(f.slots) || !f.slots.length || !f.slots.every(slot => slot && fits(slot.box, f.width, f.height)
          && inks(slot.before) && inks(slot.after) && !slot.before.includes(f.ink) && slot.after.includes(f.ink)
          && slot.before.every((ink: number) => f.beforeInventory.includes(ink)) && slot.after.every((ink: number) => f.afterInventory.includes(ink)))
        || !Array.isArray(f.matchingLinks) || !f.matchingLinks.length || !f.matchingLinks.every(link => link && point(link.from) && point(link.to))) return;
    } else if (f.kind === 'unlocated_room') {
      if (!integer(f.fieldBottom) || f.fieldBottom < 1 || f.fieldBottom > f.height || !f.largestChange
        || !fits(f.largestChange.box, f.width, f.fieldBottom) || !integer(f.largestChange.pixels) || f.largestChange.pixels < 1
        || f.largestChange.pixels > (f.largestChange.box[2] - f.largestChange.box[0] + 1) * (f.largestChange.box[3] - f.largestChange.box[1] + 1)
        || !Array.isArray(f.predictedRooms) || !f.predictedRooms.length || !f.predictedRooms.every(point) || typeof f.unregisteredMark !== 'boolean') return;
    } else return;
  }
  return structuredClone(f);
}

export function composeChartRouteReturn(facts: ChartRouteReturn): Clause {
  if (facts.kind === 'slot_consumption' || facts.kind === 'unchanged_room' || facts.kind === 'registered_chart')
    return composeChartContinuationReturn(facts);
  if (facts.kind === 'slot_gain') {
    const namedSlots = termList(...facts.slots.map(slot => noun('slot', { location: pixel([
      Math.floor((slot.box[0] + slot.box[2]) / 2), Math.floor((slot.box[1] + slot.box[3]) / 2)]) })));
    const links = noun('connection', { ink: facts.ink, ...(facts.matchingLinks.length > 1 ? { plural: true as const } : {}) });
    return sentences(action('appear', { subject: color(facts.ink), tense: 'past', destination: { preposition: 'in', term: namedSlots } }),
    action('support', { subject: noun('appearance', { of: color(facts.ink) }), object: noun('arrival', { modifier: 'predicted', location: mark(facts.marker, facts.ink) }) }),
    ...(facts.intermediatePositionUnconfirmed ? [action('remain', { subject: noun('position', { modifier: 'intermediate' }), state: 'unconfirmed' })] : []),
    action('test', { subject: such('SIC'), object: links, tense: 'can',
      ...(facts.matchingLinks.length === 1 ? { destination: { preposition: 'between' as const,
        term: rooms([facts.matchingLinks[0]!.from, facts.matchingLinks[0]!.to]) } } : {}) }),
    action('confirm', { subject: noun('return'), content: action('be', { subject: links, state: 'open' }), negative: true }));
  }
  if (facts.kind === 'unlocated_room') {
    const [l, t, r, b] = facts.largestChange.box;
    return sentences(action('extend', { subject: noun('region', { modifier: 'largest', of: noun('change') }),
      origin: pixel([l, t]), destination: { preposition: 'to', term: pixel([r, b]) }, tense: 'past' }),
    action('predict', { subject: noun('map'), object: rooms(facts.predictedRooms) }),
    action('confirm', { subject: facts.unregisteredMark ? noun('positionCue', { modifier: 'returned' }) : noun('view', { modifier: 'returned' }),
      object: noun('position'), negative: true }),
    action('keep', { subject: such('SIC'), object: count('room', facts.predictedRooms.length, undefined, facts.predictedRooms.length === 1 ? 'inferred' : 'possible'),
      destination: { preposition: 'for', term: noun('route', { modifier: 'next' }) } }));
  }
  const target = mark(facts.target, facts.targetInk);
  return sentences(...(facts.finishingOrigins.length < facts.possibleOrigins.length ? [action('predict', { subject: noun('map'),
    object: noun('arrival', { location: target }), origin: count('room', facts.finishingOrigins.length, facts.possibleOrigins.length, 'possible'), tense: 'past' })] : []),
  action('predict', { subject: noun('map'), tense: 'past', content: action('reach', {
    subject: command(facts.input), object: target, origin: rooms(facts.finishingOrigins), tense: 'would' }) }),
  action('record', { subject: noun('game'), object: noun('completion', { of: reference('level', facts.completedLevel) }), tense: 'past' }),
  action('suggest', { subject: noun('advance', { modifier: 'official' }), content: action('complete', {
    subject: noun('arrival', { location: target }), object: reference('level', facts.completedLevel), tense: 'can' }) }),
  ...(facts.finishingOrigins.length < facts.possibleOrigins.length ? [relate('if',
    action('support', { subject: noun('advance', { modifier: 'official' }), object: noun('origin', { modifier: 'inferred', location: rooms(facts.finishingOrigins) }) }),
    action('produce', { subject: noun('arrival', { location: target }), object: noun('advance', { modifier: 'official' }), tense: 'past' }))] : []),
  ...(facts.alternatingViews ? [action('show', { subject: noun('animation', { modifier: 'returned' }), object: count('view', 2, undefined, 'alternating'), tense: 'past' })] : []),
  action('confirm', { subject: noun('return'), object: noun('landing', { location: target }), negative: true }));
}
