import { chartEdgeKey, chartInventory, chartPointKey, measureChart, routeChart, type ChartEdge, type ChartPoint, type MeasuredChart } from '../logos-engine/v6-chart-navigation-geometry.ts';
import type { NativeBox, NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { measureCompactChart } from './compact-chart.ts';
import { action, color, count, input, noun, pair, reference, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

interface Base { readonly [key: string]: unknown; readonly schema: 'sic.chart-route-return.v1'; readonly beforeRef: string;
  readonly afterRef: string; readonly input: string; readonly width: number; readonly height: number }
interface Link { readonly from: ChartPoint; readonly to: ChartPoint }
interface Slot { readonly box: NativeBox; readonly before: readonly number[]; readonly after: readonly number[] }
interface ChartProbe { readonly mark: ChartPoint; readonly ink: number; readonly route: readonly ChartEdge[];
  readonly input: string; readonly provisional: boolean }
interface ChartRevelation {
  readonly level: number; readonly beforeCompleted: number; readonly afterCompleted: number;
  readonly earlierRooms: readonly ChartPoint[]; readonly returnedRooms: readonly ChartPoint[]; readonly addedRooms: readonly ChartPoint[];
  readonly links: readonly ChartEdge[]; readonly addedConnections: readonly Link[];
  readonly marks: readonly { readonly point: ChartPoint; readonly ink: number }[];
  readonly goalInk: number; readonly inventory: readonly number[]; readonly chartRooms: readonly ChartPoint[];
  readonly availableInputs: readonly string[]; readonly unconfirmed: readonly string[]; readonly probes: readonly ChartProbe[];
}
export interface ChartSlotConsumption extends Base {
  readonly kind: 'slot_consumption'; readonly ink: number; readonly fieldBottom: number; readonly slots: readonly Slot[];
  readonly beforeInventory: readonly number[]; readonly afterInventory: readonly number[]; readonly link: Link;
  readonly boundary: { readonly box: NativeBox; readonly side: 'left' | 'right' | 'top' | 'bottom';
    readonly thickness: number;
    readonly beforePixels: number; readonly afterPixels: number; readonly beforeFrameIndex: number | null; readonly frameIndex: number | null };
  readonly acquiredMarkRef: string | null; readonly connectionRecorded: true;
}
export interface ChartUnchangedRoom extends Base {
  readonly kind: 'unchanged_room'; readonly fieldBottom: number; readonly previousRooms: readonly ChartPoint[];
  readonly attemptedRooms: readonly ChartPoint[]; readonly possibleRooms: readonly ChartPoint[];
}
export interface ChartRegisteredView extends Base {
  readonly kind: 'registered_chart'; readonly earlierOrigin: ChartPoint; readonly returnedOrigin: ChartPoint;
  readonly earlierPitch: number; readonly returnedPitch: number; readonly earlierCandidates: readonly ChartPoint[];
  readonly earlierPosition: ChartPoint; readonly currentPosition: ChartPoint; readonly currentBox: NativeBox;
  readonly sharedConnections: readonly Link[]; readonly retainedOpen: readonly Link[]; readonly retainedVisits: readonly ChartPoint[];
  readonly revelation?: ChartRevelation;
}
export type ChartContinuationReturn = ChartSlotConsumption | ChartUnchangedRoom | ChartRegisteredView;
const integer = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) >= 0;
const point = (value: unknown): value is ChartPoint => Array.isArray(value) && value.length === 2 && value.every(integer);
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((v, i) => v === b[i]);
const identical = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const points = (value: unknown): value is readonly ChartPoint[] => Array.isArray(value) && value.every(point)
  && new Set(value.map(p => JSON.stringify(p))).size === value.length;
const box = (value: unknown): value is NativeBox => Array.isArray(value) && value.length === 4 && value.every(integer) && value[0]! <= value[2]! && value[1]! <= value[3]!;
const fits = (bounds: NativeBox, width: number, height: number) => box(bounds) && bounds[2] < width && bounds[3] < height;
const inks = (value: unknown): value is readonly number[] => Array.isArray(value) && value.every(integer) && new Set(value).size === value.length;
const raster = (rows: NativeRows) => Array.isArray(rows) && rows.length > 0 && Array.isArray(rows[0]) && rows[0].length > 0
  && rows.every(row => Array.isArray(row) && row.length === rows[0]!.length && row.every(integer));
const sameBoard = (before: NativeObservation, after: NativeObservation) => before.level_epoch === after.level_epoch
  && before.levels_completed === after.levels_completed && before.state === after.state;
const pairOfRasters = (first: NativeRows, second: NativeRows) => raster(first) && raster(second)
  && first.length === second.length && first[0]!.length === second[0]!.length;
const base = (before: NativeObservation, after: NativeObservation, input: string, rows: NativeRows) => ({
  schema: 'sic.chart-route-return.v1' as const, beforeRef: before.observation_ref, afterRef: after.observation_ref, input,
  width: rows[0]!.length, height: rows.length,
});
const uniquePoints = (values: readonly ChartPoint[]) => [...new Map(values.map(p => [JSON.stringify(p), p])).values()];
const linkKey = (link: Link) => [JSON.stringify(link.from), JSON.stringify(link.to)].sort().join('|');
const uniqueLinks = (links: readonly Link[]) => [...new Map(links.map(link => [linkKey(link), { from: link.from, to: link.to }])).values()];
function slotInks(rows: NativeRows, bounds: NativeBox, background: number, edge: number) {
  const values = new Set<number>();
  for (let y = bounds[1] + 1; y < bounds[3]; y++) for (let x = bounds[0] + 1; x < bounds[2]; x++) {
    const ink = rows[y]![x]!; if (ink !== background && ink !== edge) values.add(ink);
  }
  return [...values].sort((a, b) => a - b);
}
function earlierEvidence(ref: string, before: string) {
  const match = /^(.*):epoch:(\d+):revision:(\d+):frame:[^:]+$/;
  const a = match.exec(ref), b = match.exec(before);
  return !!a && !!b && a[1] === b[1] && a[2] === b[2] && Number(a[3]) <= Number(b[3]);
}

const directions: Readonly<Record<string, ChartPoint>> = { ACTION1: [0, -1], ACTION2: [0, 1], ACTION3: [-1, 0], ACTION4: [1, 0] };
/** These routes describe tests allowed by the returned map; they never select or execute the next action. */
function revealedProbes(f: Omit<ChartRevelation, 'probes'>, current: ChartPoint, origin: ChartPoint,
  opened: readonly Link[], visited: readonly ChartPoint[]): ChartProbe[] {
  const dependencies = f.marks.filter(mark => mark.ink !== f.goalInk && f.links.some(link => link.annotation === mark.ink));
  const blocked = f.links.filter(link => !f.inventory.includes(link.annotation)
    && !opened.some(known => linkKey(known) === linkKey(link)) && dependencies.some(mark => mark.ink === link.annotation)).map(chartEdgeKey);
  return dependencies.flatMap(mark => {
    if (!f.addedRooms.some(p => same(p, mark.point)) || f.inventory.includes(mark.ink) || visited.some(p => same(p, mark.point))) return [];
    if (!f.links.some(link => link.annotation === mark.ink && !opened.some(known => linkKey(known) === linkKey(link)))) return [];
    const excluded = new Set(f.marks.filter(other => !same(other.point, mark.point) && !same(other.point, origin)
      && !same(other.point, current) && !f.chartRooms.some(p => same(p, other.point)) && !visited.some(p => same(p, other.point)))
      .map(other => chartPointKey(other.point)));
    const route = routeChart({ links: f.links }, current, mark.point, excluded, blocked);
    const command = route?.length && Object.entries(directions).find(([name, delta]) => same(delta, route[0]!.delta) && f.availableInputs.includes(name));
    return route?.length && command ? [{ mark: mark.point, ink: mark.ink, route, input: command[0],
      provisional: route.some(edge => f.unconfirmed.includes(chartEdgeKey(edge))) }] : [];
  }).sort((a, b) => a.route.length - b.route.length);
}

/** Inventory loss and the boundary reaction are measured independently before connecting them to the recorded passage. */
export function measureChartSlotConsumption(args: { before: NativeObservation; after: NativeObservation; input: string;
  first: NativeRows; second: NativeRows; frames: readonly NativeRows[]; sourceChart: MeasuredChart; returnedChart: MeasuredChart;
  ink: number; edge: ChartEdge; bounds: NativeBox; beforeFrameIndex: number | null; frameIndex: number | null;
  acquiredMarkRef?: string; recordedOpen: readonly string[] }): ChartSlotConsumption | undefined {
  const { before, after, first, second, sourceChart, returnedChart, edge, ink, bounds } = args;
  if (!sameBoard(before, after) || !pairOfRasters(first, second) || !integer(ink)
    || !args.recordedOpen.includes(chartEdgeKey(edge)) || edge.annotation !== ink
    || !returnedChart.links.some(link => chartEdgeKey(link) === chartEdgeKey(edge) && link.annotation === ink)
    || sourceChart.slot_background !== returnedChart.slot_background || sourceChart.slots.length !== returnedChart.slots.length
    || !integer(returnedChart.field_bottom) || returnedChart.field_bottom < 1 || returnedChart.field_bottom > second.length) return;
  const width = second[0]!.length, height = second.length, fieldBottom = returnedChart.field_bottom;
  if (!fits(bounds, width, fieldBottom) || !sourceChart.slots.every(slot => fits(slot.bbox, width, height)
    && returnedChart.slots.some(next => same(next.bbox, slot.bbox) && next.edge === slot.edge))) return;
  const measured: Slot[] = sourceChart.slots.map(slot => ({ box: slot.bbox,
    before: slotInks(first, slot.bbox, sourceChart.slot_background, slot.edge), after: slotInks(second, slot.bbox, sourceChart.slot_background, slot.edge) }));
  const beforeInventory = [...new Set(measured.flatMap(slot => slot.before))].sort((a, b) => a - b),
    afterInventory = [...new Set(measured.flatMap(slot => slot.after))].sort((a, b) => a - b);
  if (!beforeInventory.includes(ink) || afterInventory.includes(ink)) return;
  const baseline = args.beforeFrameIndex === null ? first : integer(args.beforeFrameIndex) ? args.frames[args.beforeFrameIndex] : undefined;
  const returned = args.frameIndex === null ? second : integer(args.frameIndex) ? args.frames[args.frameIndex] : undefined;
  if (!baseline || !returned || !pairOfRasters(baseline, second) || !pairOfRasters(returned, second)
    || args.frameIndex !== null && args.beforeFrameIndex !== null && args.frameIndex <= args.beforeFrameIndex) return;
  let beforePixels = 0, afterPixels = 0;
  for (let y = 0; y < fieldBottom; y++) for (let x = 0; x < width; x++) {
    const inside = x >= bounds[0] && x <= bounds[2] && y >= bounds[1] && y <= bounds[3];
    if (!inside && baseline[y]![x] !== second[y]![x]) return;
    if (inside) {
      if (returned[y]![x] !== second[y]![x]) return;
      if (baseline[y]![x] === ink) beforePixels++;
      if (returned[y]![x] === ink) afterPixels++;
    }
  }
  if (beforePixels <= afterPixels) return;
  const [dx, dy] = edge.delta;
  if (Math.abs(dx) + Math.abs(dy) !== 1) return;
  const side = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'bottom' : 'top';
  const thickness = 2 * (returnedChart.nodes[0]?.size ?? 0);
  if (!integer(thickness) || thickness < 2 || !same(bounds, [dx > 0 ? Math.max(0, width - thickness) : 0,
    dy > 0 ? Math.max(0, fieldBottom - thickness) : 0, dx < 0 ? Math.min(width, thickness) - 1 : width - 1,
    dy < 0 ? Math.min(fieldBottom, thickness) - 1 : fieldBottom - 1])) return;
  if (side === 'right' && bounds[2] !== width - 1 || side === 'left' && bounds[0] !== 0
    || side === 'top' && bounds[1] !== 0 || side === 'bottom' && bounds[3] !== fieldBottom - 1) return;
  return { ...base(before, after, args.input, second), kind: 'slot_consumption', ink, fieldBottom,
    slots: measured.filter(slot => slot.before.includes(ink) && !slot.after.includes(ink)), beforeInventory, afterInventory,
    link: { from: edge.from, to: edge.to }, boundary: { box: bounds, side, thickness, beforePixels, afterPixels,
      beforeFrameIndex: args.beforeFrameIndex, frameIndex: args.frameIndex },
    acquiredMarkRef: args.acquiredMarkRef && earlierEvidence(args.acquiredMarkRef, before.observation_ref) ? args.acquiredMarkRef : null,
    connectionRecorded: true };
}

export function measureChartUnchangedRoom(args: { before: NativeObservation; after: NativeObservation; input: string;
  first: NativeRows; second: NativeRows; fieldBottom: number; previousRooms: readonly ChartPoint[];
  attemptedRooms: readonly ChartPoint[]; possibleRooms: readonly ChartPoint[] }): ChartUnchangedRoom | undefined {
  const { before, after, first, second, fieldBottom, previousRooms, attemptedRooms, possibleRooms } = args;
  if (!sameBoard(before, after) || !pairOfRasters(first, second) || !integer(fieldBottom) || fieldBottom < 1 || fieldBottom > first.length
    || !points(previousRooms) || !previousRooms.length || !points(attemptedRooms) || !attemptedRooms.length
    || !points(possibleRooms) || possibleRooms.length < 2
    || !identical([...possibleRooms].map(p => JSON.stringify(p)).sort(), uniquePoints([...previousRooms, ...attemptedRooms]).map(p => JSON.stringify(p)).sort())
    || first.slice(0, fieldBottom).some((row, y) => !same(row, second[y]!))) return;
  return { ...base(before, after, args.input, second), kind: 'unchanged_room', fieldBottom, previousRooms, attemptedRooms, possibleRooms };
}

/** Re-read the returned marker and registration; one matching earlier candidate is required. */
export function measureChartRegisteredView(args: { before: NativeObservation; after: NativeObservation; input: string;
  first: NativeRows; second: NativeRows; sourceChart: MeasuredChart; returnedChart: MeasuredChart;
  earlierCandidates: readonly ChartPoint[]; previousOpen: readonly string[]; returnedOpen: readonly string[];
  previousVisits: readonly string[]; returnedVisits: readonly string[]; returnedChartRooms?: readonly string[] }): ChartRegisteredView | undefined {
  const { before, after, first, second, sourceChart, returnedChart, earlierCandidates } = args;
  if (!sameBoard(before, after) || !pairOfRasters(first, second) || !points(earlierCandidates) || !earlierCandidates.length
    || !integer(sourceChart.pitch) || sourceChart.pitch < 1 || !integer(returnedChart.pitch) || returnedChart.pitch < 1) return;
  let parsed: MeasuredChart | null;
  try { parsed = measureChart(second, after, sourceChart) ?? measureCompactChart(second, after, sourceChart, [...earlierCandidates]); }
  catch { return; }
  if (!parsed || !same(parsed.current, returnedChart.current) || !same(parsed.origin, returnedChart.origin)
    || parsed.pitch !== returnedChart.pitch || same(parsed.current, parsed.origin)) return;
  const transform = ([x, y]: ChartPoint): ChartPoint => [parsed!.origin[0] + (x - sourceChart.origin[0]) / sourceChart.pitch * parsed!.pitch,
    parsed!.origin[1] + (y - sourceChart.origin[1]) / sourceChart.pitch * parsed!.pitch];
  const matching = earlierCandidates.filter(p => same(transform(p), parsed!.current));
  if (matching.length !== 1) return;
  const shared = sourceChart.links.map(edge => ({ previous: edge, from: transform(edge.from), to: transform(edge.to) }))
    .filter(edge => parsed!.links.some(link => same(link.from, edge.from) && same(link.to, edge.to)));
  const marker = parsed.nodes.find(node => same(node.center, parsed!.current));
  if (!shared.length || !marker || !fits(marker.bbox, second[0]!.length, second.length)) return;
  const retainedOpen = shared.filter(link => args.previousOpen.includes(chartEdgeKey(link.previous)) && args.returnedOpen.includes(chartEdgeKey(link)));
  const retainedVisits = sourceChart.nodes.filter(node => args.previousVisits.includes(chartPointKey(node.center))).map(node => transform(node.center))
    .filter(p => parsed!.nodes.some(node => same(node.center, p)) && args.returnedVisits.includes(chartPointKey(p)));
  const earlierRooms = sourceChart.nodes.map(node => transform(node.center)), returnedRooms = parsed.nodes.map(node => node.center);
  const addition: Omit<ChartRevelation, 'probes'> = {
    level: after.level_epoch, beforeCompleted: before.levels_completed, afterCompleted: after.levels_completed,
    earlierRooms, returnedRooms, addedRooms: returnedRooms.filter(p => !earlierRooms.some(old => same(old, p))),
    links: parsed.links, addedConnections: uniqueLinks(parsed.links.filter(link => !shared.some(known => linkKey(known) === linkKey(link)))),
    marks: parsed.nodes.flatMap(node => node.inside === null ? [] : [{ point: node.center, ink: node.inside }]),
    goalInk: parsed.goal_annotation_hypothesis, inventory: chartInventory(second, parsed),
    chartRooms: parsed.nodes.filter(node => args.returnedChartRooms?.includes(chartPointKey(node.center))).map(node => node.center),
    availableInputs: after.available_action_refs.filter(name => Object.hasOwn(directions, name)),
    unconfirmed: Array.isArray(returnedChart.unconfirmed) ? returnedChart.unconfirmed.filter((value: unknown): value is string => typeof value === 'string') : [],
  };
  return { ...base(before, after, args.input, second), kind: 'registered_chart', earlierOrigin: sourceChart.origin,
    returnedOrigin: parsed.origin, earlierPitch: sourceChart.pitch, returnedPitch: parsed.pitch, earlierCandidates,
    earlierPosition: matching[0]!, currentPosition: parsed.current, currentBox: marker.bbox,
    sharedConnections: uniqueLinks(shared), retainedOpen: uniqueLinks(retainedOpen), retainedVisits: uniquePoints(retainedVisits),
    revelation: { ...addition, probes: revealedProbes(addition, parsed.current, parsed.origin, retainedOpen, retainedVisits) } };
}

export function readChartContinuationReturn(value: unknown, beforeRef: string, afterRef: string): ChartContinuationReturn | undefined {
  if (!value || typeof value !== 'object') return;
  const f = value as ChartContinuationReturn;
  if (f.schema !== 'sic.chart-route-return.v1' || f.beforeRef !== beforeRef || f.afterRef !== afterRef || !/^ACTION[1-4]$/.test(f.input)
    || !integer(f.width) || f.width < 1 || !integer(f.height) || f.height < 1) return;
  const link = (v: Link) => !!v && point(v.from) && point(v.to) && !same(v.from, v.to);
  if (f.kind === 'slot_consumption') {
    const b = f.boundary;
    if (!integer(f.ink) || !integer(f.fieldBottom) || f.fieldBottom < 1 || f.fieldBottom > f.height || !link(f.link)
      || !inks(f.beforeInventory) || !inks(f.afterInventory) || !f.beforeInventory.includes(f.ink) || f.afterInventory.includes(f.ink)
      || !Array.isArray(f.slots) || !f.slots.length || !f.slots.every(s => s && fits(s.box, f.width, f.height) && inks(s.before) && inks(s.after)
        && s.before.includes(f.ink) && !s.after.includes(f.ink) && s.before.every((i: number) => f.beforeInventory.includes(i)) && s.after.every((i: number) => f.afterInventory.includes(i)))
      || !b || !fits(b.box, f.width, f.fieldBottom) || !['left', 'right', 'top', 'bottom'].includes(b.side)
      || !integer(b.thickness) || b.thickness < 2
      || !integer(b.beforePixels) || !integer(b.afterPixels) || b.beforePixels <= b.afterPixels
      || b.beforePixels > (b.box[2] - b.box[0] + 1) * (b.box[3] - b.box[1] + 1)
      || b.beforeFrameIndex !== null && !integer(b.beforeFrameIndex) || b.frameIndex !== null && !integer(b.frameIndex)
      || b.frameIndex !== null && b.beforeFrameIndex !== null && b.frameIndex <= b.beforeFrameIndex
      || f.acquiredMarkRef !== null && (typeof f.acquiredMarkRef !== 'string' || !earlierEvidence(f.acquiredMarkRef, beforeRef))
      || f.connectionRecorded !== true) return;
    const dx = Math.sign(f.link.to[0] - f.link.from[0]), dy = Math.sign(f.link.to[1] - f.link.from[1]);
    const side = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'bottom' : 'top';
    if (Math.abs(dx) + Math.abs(dy) !== 1 || b.side !== side || !same(b.box, [dx > 0 ? Math.max(0, f.width - b.thickness) : 0,
      dy > 0 ? Math.max(0, f.fieldBottom - b.thickness) : 0, dx < 0 ? Math.min(f.width, b.thickness) - 1 : f.width - 1,
      dy < 0 ? Math.min(f.fieldBottom, b.thickness) - 1 : f.fieldBottom - 1])) return;
  } else if (f.kind === 'unchanged_room') {
    if (!integer(f.fieldBottom) || f.fieldBottom < 1 || f.fieldBottom > f.height || !points(f.previousRooms) || !f.previousRooms.length
      || !points(f.attemptedRooms) || !f.attemptedRooms.length || !points(f.possibleRooms) || f.possibleRooms.length < 2
      || !identical([...f.possibleRooms].map(p => JSON.stringify(p)).sort(), uniquePoints([...f.previousRooms, ...f.attemptedRooms]).map(p => JSON.stringify(p)).sort())) return;
  } else if (f.kind === 'registered_chart') {
    if (![f.earlierOrigin, f.returnedOrigin, f.earlierPosition, f.currentPosition].every(point)
      || !integer(f.earlierPitch) || f.earlierPitch < 1 || !integer(f.returnedPitch) || f.returnedPitch < 1
      || !points(f.earlierCandidates) || !f.earlierCandidates.length || !fits(f.currentBox, f.width, f.height)
      || !Array.isArray(f.sharedConnections) || !f.sharedConnections.length || !f.sharedConnections.every(link)
      || !Array.isArray(f.retainedOpen) || !f.retainedOpen.every(v => link(v) && f.sharedConnections.some(s => linkKey(s) === linkKey(v)))
      || !points(f.retainedVisits)) return;
    if (uniqueLinks(f.sharedConnections).length !== f.sharedConnections.length || uniqueLinks(f.retainedOpen).length !== f.retainedOpen.length) return;
    const transform = ([x, y]: ChartPoint): ChartPoint => [f.returnedOrigin[0] + (x - f.earlierOrigin[0]) / f.earlierPitch * f.returnedPitch,
      f.returnedOrigin[1] + (y - f.earlierOrigin[1]) / f.earlierPitch * f.returnedPitch];
    const matches = f.earlierCandidates.filter(p => same(transform(p), f.currentPosition));
    if (matches.length !== 1 || !same(matches[0]!, f.earlierPosition) || !same(transform(f.earlierPosition), f.currentPosition)
      || same(f.currentPosition, f.returnedOrigin) || !same(f.currentPosition,
        [Math.floor((f.currentBox[0] + f.currentBox[2]) / 2), Math.floor((f.currentBox[1] + f.currentBox[3]) / 2)])) return;
    const d = f.revelation;
    if (d !== undefined) {
      if (!d || !integer(d.level) || d.level < 1 || !integer(d.beforeCompleted) || d.afterCompleted !== d.beforeCompleted
        || !points(d.earlierRooms) || !points(d.returnedRooms) || !points(d.addedRooms) || !points(d.chartRooms)
        || !d.returnedRooms.some(p => same(p, f.currentPosition)) || !d.returnedRooms.some(p => same(p, f.returnedOrigin))
        || !identical(d.addedRooms, d.returnedRooms.filter(p => !d.earlierRooms.some(old => same(old, p))))
        || !Array.isArray(d.links) || !d.links.length || !d.links.every((edge: ChartEdge) => link(edge) && Number.isSafeInteger(edge.annotation) && edge.annotation >= -1
          && Array.isArray(edge.delta) && edge.delta.length === 2 && edge.delta.every(Number.isSafeInteger)
          && Math.abs(edge.delta[0]) + Math.abs(edge.delta[1]) === 1
          && edge.delta.every((v: number, i: number) => v === Math.sign(edge.to[i]! - edge.from[i]!))
          && d.returnedRooms.some(p => same(p, edge.from)) && d.returnedRooms.some(p => same(p, edge.to)))
        || !Array.isArray(d.addedConnections) || !d.addedConnections.every(link)
        || !identical(d.addedConnections.map(linkKey).sort(), uniqueLinks(d.links.filter(edge => !f.sharedConnections.some(known => linkKey(known) === linkKey(edge)))).map(linkKey).sort())
        || !f.sharedConnections.every(known => d.links.some(edge => linkKey(known) === linkKey(edge)))
        || !Array.isArray(d.marks) || !d.marks.every(mark => mark && point(mark.point) && integer(mark.ink)
          && d.returnedRooms.some(p => same(p, mark.point)))
        || !points(d.marks.map(mark => mark.point)) || !integer(d.goalInk) || !inks(d.inventory)
        || !d.chartRooms.every(p => d.returnedRooms.some(room => same(room, p)))
        || !Array.isArray(d.availableInputs) || !d.availableInputs.every(name => typeof name === 'string' && Object.hasOwn(directions, name))
        || !Array.isArray(d.unconfirmed) || !d.unconfirmed.every(key => typeof key === 'string' && d.links.some(edge => chartEdgeKey(edge) === key))
        || !d.links.every(edge => edge.annotation !== -1 || d.unconfirmed.includes(chartEdgeKey(edge)))
        || !Array.isArray(d.probes)) return;
      const expected = revealedProbes(d, f.currentPosition, f.returnedOrigin, f.retainedOpen, f.retainedVisits);
      if (d.probes.length !== expected.length || d.probes.some((probe: ChartProbe, index: number) => {
        const match = expected[index]!;
        return !probe || !point(probe.mark) || !same(probe.mark, match.mark) || probe.ink !== match.ink || probe.input !== match.input
          || probe.provisional !== match.provisional || !Array.isArray(probe.route) || probe.route.length !== match.route.length
          || probe.route.some((edge: ChartEdge, i: number) => !link(edge) || !Array.isArray(edge.delta)
            || !same(edge.from, match.route[i]!.from) || !same(edge.to, match.route[i]!.to)
            || !same(edge.delta, match.route[i]!.delta) || edge.annotation !== match.route[i]!.annotation);
      })) return;
    }
  } else return;
  return structuredClone(f);
}

const pixel = (p: ChartPoint) => site(p[0] + 1, p[1] + 1, 'pixel');
const room = (p: ChartPoint) => noun('room', { location: pixel(p) });
const center = (b: NativeBox) => pixel([Math.floor((b[0] + b[2]) / 2), Math.floor((b[1] + b[3]) / 2)]);
export function composeChartContinuationReturn(f: ChartContinuationReturn): Clause {
  if (f.kind === 'slot_consumption') {
    const border = noun('border', { modifier: f.boundary.side === 'right' ? 'rightmost' : f.boundary.side === 'left' ? 'leftmost' : f.boundary.side === 'top' ? 'top' : 'lower' });
    const connection = noun('connection', { ink: f.ink });
    const frames = pair(f.boundary.beforeFrameIndex === null ? noun('board', { modifier: 'initial' }) : reference('frame', f.boundary.beforeFrameIndex + 1),
      f.boundary.frameIndex === null ? noun('board', { modifier: 'settled' }) : reference('frame', f.boundary.frameIndex + 1));
    return sentences(action('disappear', { subject: color(f.ink), origin: termList(...f.slots.map(s => noun('slot', { location: center(s.box) }))), tense: 'past' }),
      action('change', { subject: noun('count', { of: noun('pixel', { ink: f.ink, plural: true, location: border }) }),
        origin: count('pixel', f.boundary.beforePixels), destination: { preposition: 'to', term: count('pixel', f.boundary.afterPixels) }, tense: 'past' }),
      action('show', { subject: noun('comparison', { of: frames }), object: noun('change', { modifier: 'same' }), tense: 'past' }),
      ...(f.acquiredMarkRef ? [action('confirm', { subject: noun('test', { modifier: 'earlier' }), object: noun('appearance', { of: color(f.ink), location: noun('slot') }), tense: 'past' })] : []),
      action('support', { subject: noun('change', { of: border }), object: noun('opening', { of: connection }) }),
      action('include', { subject: noun('route', { modifier: 'next' }), object: connection, tense: 'can',
        destination: { preposition: 'between', term: pair(room(f.link.from), room(f.link.to)) } }));
  }
  if (f.kind === 'unchanged_room') return sentences(action('remain', { subject: noun('view', { of: noun('room') }), state: 'unchanged', tense: 'past' }),
    action('confirm', { subject: noun('view', { modifier: 'returned' }), object: noun('crossing', { of: noun('connection') }), negative: true }),
    action('keep', { subject: such('SIC'), object: termList(...f.possibleRooms.map(p => noun('room', { modifier: 'possible', location: pixel(p) }))),
      destination: { preposition: 'for', term: noun('route', { modifier: 'next' }) } }));
  const clauses: Clause[] = [action('match', { subject: noun('alignment', { of: noun('map', { plural: true }), location: noun('mark', { modifier: 'initial', location: pixel(f.returnedOrigin) }) }),
    object: count('connection', f.sharedConnections.length, undefined, 'visible') }),
    action('confirm', { subject: noun('positionCue', { modifier: 'returned' }), object: room(f.currentPosition) }),
    ...(same(f.currentPosition, f.earlierPosition) ? [] : [action('match', { subject: room(f.currentPosition), object: noun('room', { modifier: 'projected', location: pixel(f.earlierPosition) }),
      destination: { preposition: 'on' as const, term: noun('map', { modifier: 'earlier' }) } })])];
  if (f.retainedOpen.length || f.retainedVisits.length) clauses.push(action('keep', { subject: such('SIC'), object: termList(
    ...(f.retainedOpen.length ? [count('connection', f.retainedOpen.length, undefined, 'open')] : []),
    ...(f.retainedVisits.length ? [count('visit', f.retainedVisits.length, undefined, 'recorded')] : [])),
    destination: { preposition: 'for', term: noun('route', { modifier: 'next' }) } }));
  const d = f.revelation;
  if (d && (d.addedRooms.length || d.addedConnections.length)) {
    // Compact-chart adjacency can propose both directions of one unconfirmed connection.
    // Count that undirected possibility once, separately from additions with measured link evidence.
    const uncertain = new Set(d.links.filter(edge => d.unconfirmed.includes(chartEdgeKey(edge))).map(linkKey));
    const possible = d.addedConnections.filter(edge => uncertain.has(linkKey(edge))).length;
    const measured = d.addedConnections.length - possible;
    const additions = [
      ...(d.addedRooms.length ? [count('room', d.addedRooms.length, undefined, 'additional')] : []),
      ...(measured ? [count('connection', measured, undefined, 'additional')] : []),
    ];
    clauses.unshift(action('record', { subject: noun('game'), object: noun('completion', { of: reference('level', d.level) }), tense: 'past', negative: true }),
      ...(additions.length ? [action('show', { subject: noun('map', { modifier: 'returned' }), object: termList(...additions), tense: 'past' })] : []),
      ...(possible ? [action('remain', { subject: count('connection', possible, undefined, 'possible'), state: 'unconfirmed' })] : []));
    for (const probe of d.probes) {
      const mark = noun('mark', { ink: probe.ink, location: pixel(probe.mark) });
      clauses.push(action('match', { subject: noun('color', { of: mark }), object: noun('color', { of: noun('connection', { modifier: 'unverified' }) }) }),
        action('contain', { subject: noun('slot', { modifier: 'visible', plural: true }), object: color(probe.ink), negative: true }),
        action('begin', { subject: input(Number(probe.input.slice(6))), object: noun('route', { of: count('move', probe.route.length) }),
          origin: room(f.currentPosition), purpose: action('test', { object: mark }), tense: 'can' }));
      if (probe.provisional) clauses.push(action('include', { subject: noun('route'), object: noun('connection', { modifier: 'unconfirmed', article: 'a' }) }));
    }
  }
  if (!d?.probes.length) clauses.push(action('begin', { subject: noun('route', { modifier: 'next' }), origin: room(f.currentPosition), tense: 'can' }));
  return sentences(...clauses);
}
