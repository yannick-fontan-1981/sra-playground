import { createdAccess, uniqueOpening, useCreatedAccess, type CreatedAccess } from './inner-voice-created-access.ts';
import { composeCompartmentGrowthChoice } from './choice-compartment-growth-rationale.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame, observedSettledRegions } from './completion-evidence.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { sicNeedId } from './need-identity.ts';
import { selectTimedCompartment } from './timed-compartment-growth.ts';
import type { TimedCompartmentChoice } from './timed-compartment-growth.ts';
import { completionAnimationOnOldBoard, continueRoleAfterPublicCompletion, publicCompletionFrames } from './observed-role-completion.ts';
import { compartmentRecallRationale } from './choice-recalled-rationales.ts';

export const compartmentGrowthId = 'sic_verify_compartment_growth';

type Room = { box: NativeBox; index: number };
export type Gate = { point: NativePoint; rooms: readonly [number, number]; axis: NativePoint };
export type CompartmentLayout = { floor: number; rooms: Room[]; gates: Gate[] };
export type Inhabitant = { box: NativeBox; area: number; color: number; room: number };

function inside([x, y]: NativePoint, [l, t, r, b]: NativeBox): boolean {
  return x >= l && x <= r && y >= t && y <= b;
}

function includeOpenPartitions(layout: CompartmentLayout, rows: NativeRows, minimumSide = 8, maximumRooms = 16): CompartmentLayout {
  const { rooms, floor, gates } = layout;
  const sample = ({ point: [x, y], axis: [dx, dy] }: Gate, offset: number) => rows[y + dx * offset]?.[x + dy * offset];
  const styles = gates.flatMap(gate => {
    const wall = sample(gate, 4), shoulder = sample(gate, 3);
    return wall !== undefined && shoulder !== undefined && wall !== shoulder && wall !== floor && shoulder !== floor
      && sample(gate, -4) === wall && sample(gate, -3) === shoulder ? [{ wall, shoulder }] : [];
  });
  const apertures: Gate[] = [];
  const boxes = rooms.flatMap(({ box: [l, t, r, b] }) => {
    const partitions: { gate: Gate; boxes: NativeBox[] }[] = [];
    for (const [dx, dy] of [[1, 0], [0, 1]] as const) {
      for (let y = t + minimumSide * dy; y <= b - minimumSide * dy; y++) for (let x = l + minimumSide * dx; x <= r - minimumSide * dx; x++) {
        const gate: Gate = { point: [x, y], axis: [dx, dy], rooms: [-1, -1] };
        if (![-2, -1, 0, 1, 2].every(offset => sample(gate, offset) === floor)) continue;
        const style = styles.find(({ wall, shoulder }) => sample(gate, -4) === wall && sample(gate, 4) === wall
          && sample(gate, -3) === shoulder && sample(gate, 3) === shoulder);
        if (!style) continue;
        const first = dx ? t - y : l - x, last = dx ? b - y : r - x;
        const strip = Array.from({ length: last - first + 1 }, (_, index) => index + first);
        if (!strip.every(offset => Math.abs(offset) <= 3 || sample(gate, offset) === style.wall)) continue;
        const next: NativeBox[] = dx ? [[l, t, x - 1, b], [x + 1, t, r, b]] : [[l, t, r, y - 1], [l, y + 1, r, b]];
        partitions.push({ gate, boxes: next });
      }
    }
    if (partitions.length !== 1) return [[l, t, r, b] as NativeBox];
    apertures.push(partitions[0]!.gate);
    return partitions[0]!.boxes;
  });
  if (!apertures.length || boxes.length > maximumRooms) return layout;
  const separated = boxes.map((box, index) => ({ box, index }));
  const connected = [...gates, ...apertures].flatMap((gate): Gate[] => {
    const [x, y] = gate.point, [dx, dy] = gate.axis;
    const left = separated.find(room => inside([x - dx, y - dy], room.box));
    const right = separated.find(room => inside([x + dx, y + dy], room.box));
    return left && right && left !== right ? [{ ...gate, rooms: [left.index, right.index] }] : [];
  });
  return connected.length === gates.length + apertures.length && gateRegion(0, connected).size === separated.length
    ? { floor, rooms: separated, gates: connected } : layout;
}

export function measureCompartments(rows: NativeRows): CompartmentLayout | null {
  const parts = geometricComponents(rows);
  const complete = (layout: CompartmentLayout, side?: number, limit?: number) => {
    const separated = includeOpenPartitions(layout, rows, side, limit);
    return completeCompartmentLattice(separated, rows, parts) ?? separated;
  };
  const rectangles = parts.filter(({ bbox: [l, t, r, b] }) =>
    l > 0 && t > 0 && r < (rows[0]?.length ?? 0) - 1 && b < rows.length - 1
    && r - l >= 7 && b - t >= 7);
  const interior = rectangles.filter(({ bbox: [l, t, r, b], area }) => area * 5 >= (r - l + 1) * (b - t + 1) * 4);
  const layouts = compartmentLayouts(rows, parts, interior);
  if (layouts.length) return layouts.length === 1 ? complete(layouts[0]!) : null;
  // Occupants can hide part of the floor. Recover a candidate only when its corners
  // are visible and the same gate markers still connect the whole layout.
  const occupied = rectangles.filter(part => {
    if (interior.includes(part)) return true;
    const { bbox: [l, t, r, b], area, color } = part;
    const corners: NativePoint[] = [[l, t], [r, t], [l, b], [r, b]];
    return corners.every(([x, y]) => rows[y]?.[x] === color)
      && area * 4 >= (r - l + 1) * (b - t + 1) * 3;
  });
  const recovered = compartmentLayouts(rows, parts, occupied);
  if (recovered.length) return recovered.length === 1 ? complete(recovered[0]!) : null;
  const clipped = parts.filter(({ bbox: [l, t, r, b], area }) =>
    l > 0 && t > 0 && r === (rows[0]?.length ?? 0) - 2 && b < rows.length - 1
    && r - l >= 4 && r - l < 7 && b - t >= 7 && area * 5 >= (r - l + 1) * (b - t + 1) * 4);
  if (!clipped.length) return null;
  const extended = compartmentLayouts(rows, parts, [...occupied, ...clipped], 32);
  return extended.length === 1 ? complete(extended[0]!, 5, 32) : null;
}

function completeCompartmentLattice(layout: CompartmentLayout, rows: NativeRows,
  parts: ReturnType<typeof geometricComponents>): CompartmentLayout | null {
  const { floor } = layout;
  const regions = parts.filter(({ color, bbox: [l, t, r, b], area }) => color === floor && l > 0 && t > 0
    && r < rows[0]!.length - 1 && b < rows.length - 1 && r - l >= 4 && b - t >= 4
    && area * 3 >= (r - l + 1) * (b - t + 1) * 2);
  const spans = (axis: 0 | 1) => {
    const groups = new Map<string, { start: number; end: number; positions: Set<number> }>();
    for (const { bbox } of regions) {
      const start = bbox[axis], end = bbox[axis + 2]!, key = start + ',' + end;
      const span = groups.get(key) ?? { start, end, positions: new Set<number>() };
      span.positions.add(bbox[1 - axis]!);
      groups.set(key, span);
    }
    return [...groups.values()].filter(span => span.positions.size >= 2).sort((a, b) => a.start - b.start);
  };
  const columns = spans(0), bands = spans(1), count = columns.length * bands.length;
  const consecutive = (values: ReturnType<typeof spans>) => values.length > 1
    && values.slice(1).every(({ start }, i) => start === values[i]!.end + 2);
  if (count <= layout.rooms.length || count > 32 || !consecutive(columns) || !consecutive(bands)) return null;
  const rooms: Room[] = bands.flatMap(({ start: t, end: b }, row) => columns.map(({ start: l, end: r }, col) =>
    ({ box: [l, t, r, b], index: row * columns.length + col })));
  if (rooms.some(({ box: [l, t, r, b] }) => {
    const visible = rows.slice(t, b + 1).flatMap(row => row.slice(l, r + 1)).filter(ink => ink === floor).length;
    return visible * 3 < (r - l + 1) * (b - t + 1) * 2;
  })) return null;
  const at = ({ point: [x, y], axis: [dx, dy] }: Gate, i: number) => rows[y + i * dx]?.[x + i * dy];
  const styles = layout.gates.flatMap(gate => {
    const mark = at(gate, 0), rim = at(gate, 1);
    return mark !== undefined && rim !== undefined && mark !== floor && rim !== floor && mark !== rim
      && [-2, -1, 2].every(i => at(gate, i) === rim) ? [{ mark, rim }] : [];
  });
  if (!styles.length) return null;
  const gates = rooms.flatMap(({ box: [l, t, r, b], index }) => {
    const col = index % columns.length, row = Math.floor(index / columns.length);
    const scan = (start: number, end: number, axis: NativePoint, next: number) =>
      Array.from({ length: end - start + 1 }, (_, i): Gate => ({
        point: axis[0] ? [r + 1, start + i] : [start + i, b + 1], axis, rooms: [index, next],
      })).filter(gate => styles.some(({ mark, rim }) => at(gate, 0) === mark && [-2, -1, 1, 2].every(i => at(gate, i) === rim))
        || layout.gates.some(prior => prior.point.every((value, i) => value === gate.point[i])
          && prior.axis.every((value, i) => value === gate.axis[i])));
    return [...(col + 1 < columns.length ? scan(t, b, [1, 0], index + 1) : []),
      ...(row + 1 < bands.length ? scan(l, r, [0, 1], index + columns.length) : [])];
  });
  if (gates.length > rooms.length * 2 || gateRegion(0, gates).size !== rooms.length) return null;
  return { floor, rooms, gates };
}

function compartmentLayouts(rows: NativeRows, parts: ReturnType<typeof geometricComponents>, interior: ReturnType<typeof geometricComponents>,
  maximumRooms = 16): CompartmentLayout[] {
  const floors = [...new Set(interior.map(part => part.color))];
  return floors.flatMap(floor => {
    const rooms = interior.filter(part => part.color === floor).map((part, index) => ({ box: part.bbox, index }));
    if (rooms.length < 3 || rooms.length > maximumRooms) return [];
    const byMarker = new Map<string, Gate[]>();
    for (const part of parts) {
      if (part.area !== 1 || part.color === floor) continue;
      const [x, y] = part.bbox;
      for (const axis of [[1, 0], [0, 1]] as const) {
        const [dx, dy] = axis;
        const left = rooms.find(room => inside([x - dx, y - dy], room.box));
        const right = rooms.find(room => inside([x + dx, y + dy], room.box));
        if (!left || !right || left === right) continue;
        const rim = rows[y - dx]?.[x + dy];
        if (rim === undefined || rim === part.color || rim === floor || rows[y + dx]?.[x - dy] !== rim
          || rows[y - 2 * dx]?.[x + 2 * dy] !== rim || rows[y + 2 * dx]?.[x - 2 * dy] !== rim) continue;
        const key = part.color + '/' + rim;
        const gates = byMarker.get(key) ?? [];
        gates.push({ point: [x, y], axis, rooms: [left.index, right.index] });
        byMarker.set(key, gates);
      }
    }
    return [...byMarker.values()].flatMap(gates => gates.length >= rooms.length - 1 && gates.length <= 2 * rooms.length
      && gateRegion(0, gates).size === rooms.length ? [{ rooms, floor, gates }] : []);
  });
}

export function gateRegion(origin: number, gates: readonly Gate[]): Set<number> {
  const seen = new Set([origin]), queue = [origin];
  for (const room of queue) for (const gate of gates) {
    if (!gate.rooms.includes(room)) continue;
    const next = gate.rooms.find(other => other !== room)!;
    if (seen.has(next)) continue;
    seen.add(next);
    queue.push(next);
  }
  return seen;
}

export function openGates(layout: CompartmentLayout, rows: NativeRows): Gate[] {
  return layout.gates.filter(gate => rows[gate.point[1]]?.[gate.point[0]] === layout.floor);
}

export function readInhabitants(layout: CompartmentLayout, rows: NativeRows): Inhabitant[] {
  return geometricComponents(rows).flatMap(({ bbox, area, color }) => {
    const [l, t, r, b] = bbox;
    if (color === layout.floor || r - l !== b - t || r - l > 6) return [];
    const room = layout.rooms.find(candidate => inside([l, t], candidate.box) && inside([r, b], candidate.box));
    if (!room || area === 1 && layout.gates.some(({ point: [x, y], axis: [dx, dy] }) =>
      Math.abs(l - x) <= dx + 3 * dy && Math.abs(t - y) <= dy + 3 * dx)) return [];
    return [{ box: bbox, area, color, room: room.index }];
  });
}

type Reusable = { food: number; starter: number; activated: number; grower: number; threshold: number; evidence: string[]; completed: number };
type Encounter = { color: number; shape: string; latch: number[]; ref: string; access: CreatedAccess; attempted?: true };
type Calibration = { layout: CompartmentLayout; threshold: number; feeding?: Pick<Reusable, 'food' | 'starter' | 'activated'> & { ref: string };
  encounter?: Encounter };
export type CompartmentFeedingOption = { gate: Gate; participants: number; resources: number; links: number; score: number };
type Choice = {
  gate: Gate; phase: 'feed' | 'grow' | 'connect' | 'encounter'; focus: Inhabitant[]; threshold: Inhabitant;
  feeding?: readonly CompartmentFeedingOption[];
};
type TurnMeter = { row: number; first: number; step: number; pending: number; spent: number; ref: string };
type Local = { epoch: number; layout: CompartmentLayout; evidence: string[]; stopped?: boolean; clockGate?: Gate; stagedGrowth?: boolean };
type Proposal = NativeProposal & { local: Local; choice: Choice | TimedCompartmentChoice; needId: string; food: number; grower: number;
  timing?: { meter: TurnMeter; turns: number } };

function learnMeter(layout: CompartmentLayout, before: NativeRows, after: NativeRows, ref: string): TurnMeter | null {
  const limit = Math.min(...layout.rooms.map(room => room.box[1]));
  for (let row = 0; row < limit; row++) {
    const line = before[row]!, next = after[row]!;
    const changes = line.flatMap((value, x) => next[x] !== value ? [x] : []);
    if (changes.length !== 1) continue;
    const at = changes[0]!, pending = line[at]!, spent = next[at]!;
    const marks = line.flatMap((value, x) => value === pending ? [x] : []);
    const step = marks.length > 1 ? marks[1]! - marks[0]! : 0;
    if (marks.length < 3 || step < 2 || !marks.every((x, i) => x === marks[0]! + i * step)) continue;
    return { row, first: marks[0]!, step, pending, spent, ref };
  }
  return null;
}

function readMeter(rows: NativeRows, meter: TurnMeter) {
  const line = rows[meter.row];
  if (!line) return null;
  let turns = 0, slots = 0, seenSpent = false;
  for (let x = meter.first; x < line.length; x += meter.step) {
    if (line[x] !== meter.pending && line[x] !== meter.spent) break;
    if (line[x] === meter.spent) seenSpent = true;
    else if (seenSpent) return null;
    else turns++;
    slots++;
  }
  return slots >= 3 ? turns : null;
}

function uniqueLargest(population: readonly Inhabitant[]): Inhabitant | undefined {
  const sorted = [...population].sort((a, b) => b.area - a.area);
  return sorted[0] && sorted[1] && sorted[0].area > sorted[1].area ? sorted[0] : undefined;
}

function learnFeeding(before: Inhabitant[], after: Inhabitant[], ref: string): Calibration['feeding'] {
  const smallest = Math.min(...before.map(sprite => sprite.area));
  const palette = [...new Set(before.filter(sprite => sprite.area === smallest).map(sprite => sprite.color))];
  const largestLoss = palette.map(color => ({ color, loss: before.filter(sprite => sprite.color === color).length
    - after.filter(sprite => sprite.color === color).length })).sort((a, b) => b.loss - a.loss);
  const food = largestLoss[0];
  const activated = [...new Set(after.filter(sprite => sprite.area === smallest && !palette.includes(sprite.color)).map(sprite => sprite.color))];
  if (!food || food.loss < 2 || food.loss <= (largestLoss[1]?.loss ?? 0) || activated.length !== 1) return undefined;
  const starter = palette.filter(color => color !== food.color);
  return starter.length === 1 ? { food: food.color, starter: starter[0]!, activated: activated[0]!, ref } : undefined;
}

function inhabitantShape(rows: NativeRows, sprite: Inhabitant): string {
  const [left, top, right, bottom] = sprite.box;
  return rows.slice(top, bottom + 1).map(row => row.slice(left, right + 1).map(ink => Number(ink === sprite.color)).join('')).join('/');
}

function latchPattern(rows: NativeRows, { point: [x, y], axis: [dx, dy] }: Gate): number[] {
  return [-2, -1, 0, 1, 2].map(offset => rows[y + dx * offset]?.[x + dy * offset] ?? -1);
}

const encounterRole = (sprite: Inhabitant, shape: string) => 'participant/' + sprite.color + '/' + shape;
const clickAt = (x: number, y: number) => 'ACTION6:' + x + ',' + y;
function learnEncounter(calibration: Calibration, gate: Gate, first: NativeRows, second: NativeRows,
  priorRef: string, ref: string, producer: string): Encounter | undefined {
  if (!calibration.feeding) return;
  const { layout, threshold } = calibration, before = readInhabitants(layout, first), after = readInhabitants(layout, second);
  const references = before.filter(sprite => sprite.color === threshold), reference = references[0];
  if (references.length !== 1 || !reference || !after.some(sprite => sprite.color === threshold
    && sprite.box.every((value, index) => value === reference.box[index]) && inhabitantShape(second, sprite) === inhabitantShape(first, reference))) return;
  const region = gateRegion(gate.rooms[0], openGates(layout, second));
  if (region.has(reference.room)) return;
  const prior = before.filter(sprite => region.has(sprite.room)), largest = Math.max(0, ...prior.map(sprite => sprite.area));
  const shape = inhabitantShape(first, reference);
  const candidates = after.filter(sprite => region.has(sprite.room) && sprite.area > largest
    && !before.some(other => other.color === sprite.color) && inhabitantShape(second, sprite) === shape);
  const access = createdAccess(priorRef,ref,producer,prior.map(s => encounterRole(s,inhabitantShape(first,s))),
    candidates.map(s => encounterRole(s,shape)));
  if (access && candidates.length === 1) return { color: candidates[0]!.color, shape, latch: latchPattern(first, gate), ref, access };
}

function selectUnprovedEncounter(calibration: Calibration, rows: NativeRows, at: string): Choice | null {
  const { layout, encounter } = calibration;
  if (!encounter || encounter.attempted) return null;
  const contents = readInhabitants(layout, rows), candidates = contents.filter(sprite => sprite.color === encounter.color),
    references = contents.filter(sprite => sprite.color === calibration.threshold);
  const candidate = candidates[0], reference = references[0];
  if (candidates.length !== 1 || references.length !== 1 || !candidate || !reference
    || inhabitantShape(rows, candidate) !== encounter.shape || inhabitantShape(rows, reference) !== encounter.shape) return null;
  const open = openGates(layout, rows), source = gateRegion(candidate.room, open), destination = gateRegion(reference.room, open);
  const links = layout.gates.filter(gate => !open.includes(gate)
    && latchPattern(rows,gate).every((ink,i) => ink === encounter.latch[i]))
    .map(gate => ({ gate, input: clickAt(...gate.point), ends: gate.rooms }));
  const input = uniqueOpening(at,source,destination,links);
  const match = links.find(link => link.input === input);
  const liveRole = encounterRole(candidate,inhabitantShape(rows,candidate));
  if (!match || !useCreatedAccess(encounter.access,at,[liveRole],match.input,
    {role:liveRole,learnedAt:encounter.ref})) return null;
  return { gate: match.gate, phase: 'encounter', focus: [candidate], threshold: reference };
}

export function selectCompartmentInteraction(layout: CompartmentLayout, rows: NativeRows, model: Reusable): Choice | null {
  const contents = readInhabitants(layout, rows);
  const threshold = contents.find(sprite => sprite.color === model.threshold);
  if (!threshold || contents.filter(sprite => sprite.color === model.threshold).length !== 1) return null;
  const open = openGates(layout, rows);
  const connected = gateRegion(threshold.room, open);
  const closed = layout.gates.filter(gate => !open.includes(gate));
  const growers = contents.filter(sprite => sprite.color === model.grower).sort((a, b) => b.area - a.area);
  const grower = growers[0];
  if (grower && grower.area >= threshold.area) {
    const source = gateRegion(grower.room, open);
    const gate = closed.find(candidate => candidate.rooms.some(room => source.has(room))
      && candidate.rooms.some(room => connected.has(room)));
    return gate ? { gate, phase: 'connect', focus: [grower], threshold } : null;
  }
  const food = contents.filter(sprite => sprite.color === model.food);
  const activated = contents.filter(sprite => sprite.color === model.activated);
  if (grower && growers.length >= 2) {
    const companion = growers.find(sprite => sprite !== grower && sprite.area <= grower.area
      && gateRegion(grower.room, open).has(sprite.room));
    if (!companion) return null;
    // A door outside the current interaction can release the next turn while
    // preserving the connectivity of both participants.
    const source = gateRegion(grower.room, open);
    const gate = closed.find(candidate => candidate.rooms.every(room => !source.has(room) && !connected.has(room)));
    return gate ? { gate, phase: 'grow', focus: [grower, companion], threshold } : null;
  }
  const candidates = activated.length ? activated : contents.filter(sprite => sprite.color === model.starter);
  const choices = closed.flatMap(gate => {
    if (gate.rooms.some(room => connected.has(room))) return [];
    const [a, b] = gate.rooms.map(room => gateRegion(room, open));
    if (!a || !b || a.has(gate.rooms[1])) return [];
    const pairs = [[a, b], [b, a]].map(([from, to]) => ({
      actors: candidates.filter(sprite => from!.has(sprite.room)), food: food.filter(sprite => to!.has(sprite.room)),
    }));
    return pairs.flatMap(pair => pair.actors.length && pair.food.length ? [{ gate, pair, score: pair.actors.length * pair.food.length }] : []);
  }).sort((a, b) => b.score - a.score);
  const next = choices[0];
  return next && next.score > (choices[1]?.score ?? 0)
    ? { gate: next.gate, phase: 'feed', focus: [...next.pair.actors, ...next.pair.food], threshold,
      feeding: choices.map(({ gate, pair, score }) => ({ gate, participants: pair.actors.length, resources: pair.food.length, links: 1, score })) } : null;
}

export function recalledCompartmentChoiceRationale(choice: Choice, model: Pick<Reusable, 'food' | 'grower'>, evidence: readonly string[]) {
  return compartmentRecallRationale({ phase: choice.phase, areas: choice.focus.map(piece => piece.area), reference: choice.threshold.area,
    gate: choice.gate.point, rooms: choice.gate.rooms, feeding: choice.feeding ?? [], food: model.food, grower: model.grower }, evidence);
}

type CompartmentChoice = Choice | TimedCompartmentChoice;

/** Snapshot the selected branch before issuing the click. This metadata cannot
 * change the chosen gate, search order, clock policy or native guards. */
export function compartmentGrowthChoiceRationale(choice: CompartmentChoice, layout: CompartmentLayout,
  rows: NativeRows, turns: number | null, evidence: readonly string[], learningEvidence: readonly string[] = []) {
  const tracked = choice.focus[0];
  if (!tracked) return;
  const open = openGates(layout, rows), opens = !open.includes(choice.gate);
  const after = opens ? [...open, choice.gate] : open.filter(gate => gate !== choice.gate);
  const route = 'route' in choice ? choice.route : [];
  const protectedRegion = gateRegion(choice.threshold.room, open);
  const boundary = route.find(gate => !open.includes(gate) && gate.rooms.some(room => protectedRegion.has(room)));
  const beforeRegion = gateRegion(tracked.room, open), afterRegion = gateRegion(tracked.room, after);
  const companions = choice.focus.slice(1);
  return composeCompartmentGrowthChoice({
    phase: choice.phase, gate: choice.gate.point, opens, tracked, reference: choice.threshold, companions,
    route: route.map(gate => ({ point: gate.point, open: open.includes(gate) })),
    boundary: boundary?.point ?? null,
    connectedBefore: beforeRegion.has(choice.threshold.room), connectedAfter: afterRegion.has(choice.threshold.room),
    reachableBefore: companions.filter(piece => beforeRegion.has(piece.room)).length,
    newlyReachable: companions.filter(piece => !beforeRegion.has(piece.room) && afterRegion.has(piece.room)).length,
    preservesAccess: companions.filter(piece => beforeRegion.has(piece.room)).every(piece => afterRegion.has(piece.room)),
    preservesApproach: route.filter(gate => open.includes(gate)).every(gate => after.includes(gate)),
    turns, reusesClock: 'reusesClock' in choice && choice.reusesClock === true,
    matchingShape: inhabitantShape(rows, tracked) === inhabitantShape(rows, choice.threshold), learningEvidence,
    feeding: (choice.feeding ?? []).map(option => ({ point: option.gate.point, participants: option.participants,
      resources: option.resources, links: option.links, score: option.score })),
  }, evidence);
}

const gateLocation = ({ point: [x, y] }: Gate) => `column ${x + 1}, row ${y + 1}`;
const quantity = (count: number, unit: string) => `${count} ${unit}${count === 1 ? '' : 's'}`;
const feedingCounts = (option: CompartmentFeedingOption) =>
  `${quantity(option.participants, 'participant')}, ${quantity(option.resources, 'resource')}, and ${quantity(option.links, 'passage')} on the route`;

function plannedCompartmentChoice(choice: CompartmentChoice, layout: CompartmentLayout, rows: NativeRows) {
  const open = openGates(layout, rows), opens = !open.includes(choice.gate);
  const from = choice.focus[0], reference = choice.threshold;
  const route = 'route' in choice ? choice.route : [];
  const pending = route.filter(gate => !open.includes(gate));
  const connected = (a: number, b: number, gates: Gate[]) => gateRegion(a, gates).has(b);
  const referenceRegion = gateRegion(reference.room, open);
  const toggled = (gate: Gate) => open.includes(gate) ? open.filter(other => other !== gate) : [...open, gate];
  const meetsReference = (gates: Gate[]) => !!from && connected(from.room, reference.room, gates);
  const reachesGroup = (gates: Gate[]) => !!from && choice.focus.slice(1).some(sprite =>
    !connected(from.room, sprite.room, open) && connected(from.room, sprite.room, gates));
  const expectedToggle = `Check whether the passage at ${gateLocation(choice.gate)} ${opens ? 'opens' : 'closes'}`;
  const growthCheck = from ? ` and whether the tracked piece grows beyond ${from.area} pixels.` : '.';
  const comparedAreas = from ? `The tracked piece covers ${from.area} pixels and the reference piece covers ${reference.area}.` : '';
  const feeding = choice.feeding ?? [];
  const selectedFeed = feeding[0];
  let why: string | undefined, expected: string | undefined;
  if (selectedFeed) {
    why = `The route via ${gateLocation(choice.gate)} gives the best feeding score with ${feedingCounts(selectedFeed)}. The score multiplies the first two counts and divides by the number of passages.`;
  } else if (choice.phase === 'join_candidates') {
    why = `${comparedAreas} The passage at ${gateLocation(choice.gate)} starts a route from the growing piece to the other small pieces while keeping the reference isolated.`;
    expected = `${expectedToggle} and whether the opening makes another group reachable.`;
  } else if (choice.phase === 'prepare_route') {
    const boundary = pending.find(gate => gate.rooms.some(room => referenceRegion.has(room)));
    const isolation = boundary && boundary !== choice.gate && !meetsReference(toggled(choice.gate))
      ? ` The passage to the reference at ${gateLocation(boundary)} stays closed.` : '';
    why = `${comparedAreas} ${route.includes(choice.gate) ? 'Open a passage along the route to the larger resources.' : 'Use a remote passage to give the group another turn.'}${isolation} The route has ${quantity(pending.length, 'closed passage')} left.`;
    expected = expectedToggle + growthCheck;
  } else if (choice.phase === 'stage_growth') {
    why = `${comparedAreas} The next passage on the approach reaches ${quantity(choice.focus.length - 1, 'smaller piece')} while keeping the reference isolated.`;
    expected = expectedToggle + growthCheck;
  } else if (choice.phase === 'advance_growth') {
    why = `${comparedAreas} Toggling the passage at ${gateLocation(choice.gate)} spends one turn and preserves the links already opened along the planned approach.`;
    expected = expectedToggle + growthCheck;
  } else if (choice.phase === 'advance_encounter') {
    why = `${comparedAreas} The pieces are already connected. ${choice.reusesClock ? 'Reuse the last passage that advanced a turn' : 'Use a passage outside their current route'} to spend another turn without separating them.`;
    expected = `${expectedToggle} and whether the pieces remain connected as the board spends one turn.`;
  }
  const alternatives = layout.gates.filter(gate => gate !== choice.gate).map(gate => {
    const alternativeGraph = toggled(gate), connectsReference = meetsReference(alternativeGraph);
    const otherFeed = feeding.find(option => option.gate === gate);
    let reason: string, suitable = false;
    if (selectedFeed && otherFeed) {
      suitable = true;
      reason = `The best feeding route that starts here has ${feedingCounts(otherFeed)}. It ${otherFeed.score === selectedFeed.score
        ? 'ties the chosen score and comes later in the search order' : 'scores lower under the same comparison'}.`;
    } else if (choice.phase === 'advance_encounter') {
      suitable = connectsReference;
      reason = suitable ? 'This toggle would keep the two pieces connected. The chosen passage follows the current route and turn policy.'
        : 'Closing this passage would separate the two pieces before their encounter.';
    } else if (choice.phase === 'connect' || choice.phase === 'open_encounter' || choice.phase === 'encounter') {
      reason = connectsReference ? 'This toggle also joins the two pieces. The current plan selected the recorded passage for the encounter.'
        : 'This toggle leaves the two pieces in separate compartments.';
      suitable = connectsReference;
    } else if (connectsReference && !meetsReference(open)) {
      reason = 'This toggle would connect the reference before the current preparation is complete.';
    } else if (choice.phase === 'grow' && gate.rooms.some(room => referenceRegion.has(room))) {
      reason = 'This toggle affects the rooms connected to the reference. This turn is reserved for growth elsewhere.';
    } else if (route.includes(gate) && !open.includes(gate)) {
      suitable = true;
      reason = choice.phase === 'stage_growth'
        ? 'This passage comes later on the approach. The selected step opens access to the group on the way there.'
        : 'This passage belongs to the planned route. The current step prepares a different part of that route first.';
    } else if (reachesGroup(alternativeGraph)) {
      suitable = true;
      reason = 'This toggle would bring a tracked piece into reach. The current plan has a different next passage.';
    } else if (choice.phase === 'grow' || choice.phase === 'advance_growth' || choice.phase === 'prepare_route' && !route.includes(choice.gate)) {
      const touchesGroup = !!from && gate.rooms.some(room => connected(from.room, room, open));
      suitable = !touchesGroup || choice.phase !== 'grow';
      reason = touchesGroup ? 'This passage touches the growth group. Toggling it changes the space they can use.'
        : 'This toggle is remote from the growth group. The current plan uses the selected passage to spend the next turn.';
    } else {
      reason = selectedFeed ? 'The feeding search found no ranked route that starts with this toggle.'
        : 'This toggle does not connect any of the additional pieces targeted by the current step.';
    }
    return { id: `Click ${gateLocation(gate)}`, applicability: 'applicable', result: suitable ? 'lower_priority' : 'no_plan', reason };
  });
  return { why, expected, alternatives };
}

export function explainCompartmentExperiment(choice: CompartmentChoice, purpose: string, turns: number | null = null,
  current?: { layout: CompartmentLayout; rows: NativeRows }) {
  const meeting = ['encounter', 'connect', 'open_encounter', 'advance_encounter'].includes(choice.phase);
  const size = choice.focus[0]?.area;
  const reserve = turns === null ? '' : ` The reserve shows ${turns} ${turns === 1 ? 'turn' : 'turns'} left.`;
  const at = gateLocation(choice.gate);
  const why = meeting && size !== undefined ? `The pieces measure ${size} and ${choice.threshold.area} pixels. ${purpose}`
    : choice.phase === 'grow' && size !== undefined
      ? `The largest piece in this group covers ${size} pixels and the isolated reference covers ${choice.threshold.area}. The control at ${at} gives the group another turn while the reference stays isolated.`
      : purpose;
  const expected = meeting ? `Check whether the passage at ${at} opens and whether the grown piece reaches the isolated one.`
    : choice.phase === 'feed' || choice.phase === 'feed_route' ? `Check whether the passage at ${at} opens and the small pieces use any of the reachable resources.`
      : 'Compare the size of the growing piece and whether the planned passage stays available.';
  const detail = current && plannedCompartmentChoice(choice, current.layout, current.rows);
  return { why: `${detail?.why ?? why}${reserve}`, expected: detail?.expected ?? expected,
    ...(detail?.alternatives.length ? { alternatives: detail.alternatives } : {}) };
}

function clickInterface(observation: NativeObservation): boolean {
  return observation.available_action_refs.includes('ACTION6')
    && !observation.available_action_refs.some(ref => /^ACTION[1-5]$/.test(ref));
}

export function assessCompartmentInteraction(proposal: Pick<Proposal, 'local' | 'choice' | 'food' | 'grower' | 'timing'>, before: NativeRows, after: NativeRows): string | null {
  const { layout } = proposal.local;
  const { choice } = proposal;
  const { gate, phase, focus } = choice;
  if (phase === 'encounter') return !openGates(layout, before).includes(gate) && openGates(layout, after).includes(gate)
    && proposal.timing && readMeter(after, proposal.timing.meter) === proposal.timing.turns - 1
    ? 'gate_opened_for_unproved_encounter' : null;
  if ('expectedOpen' in choice) {
    const timing = proposal.timing;
    const flipped = openGates(layout, before).includes(gate) !== choice.expectedOpen
      && openGates(layout, after).includes(gate) === choice.expectedOpen;
    return flipped && timing && readMeter(after, timing.meter) === timing.turns - 1 ? 'door_changed_and_turn_spent' : null;
  }
  if (!openGates(layout, after).includes(gate)) return null;
  const previous = readInhabitants(layout, before), next = readInhabitants(layout, after);
  if (phase === 'feed') {
    const remainingFood = (population: Inhabitant[]) => population.filter(actor => actor.color === proposal.food).length;
    return remainingFood(next) < remainingFood(previous) ? 'gate_opened_and_observed_resource_consumed' : null;
  }
  if (phase === 'grow') {
    return next.some(actor => actor.color === proposal.grower && actor.area > Math.max(...focus.map(sprite => sprite.area)))
      ? 'growth_observed_after_remote_gate_opening' : null;
  }
  return null;
}

function timedPassageReturn(proposal: Proposal, first: NativeRows, second: NativeRows, frames: readonly NativeRows[],
  before: NativeObservation, after: NativeObservation) {
  const { choice, timing, local: { layout } } = proposal;
  if (!timing || !('expectedOpen' in choice)) return { events: [] };
  const { gate, expectedOpen, phase } = choice, { meter, turns } = timing;
  const [x, y] = gate.point, [dx, dy] = gate.axis;
  const spent = meter.first + (turns - 1) * meter.step;
  const passage: NativeBox = [x - 2 * dy, y - 2 * dx, x + 2 * dy, y + 2 * dx];
  const reserve: NativeBox = [spent, meter.row, spent, meter.row];
  const animation = observedCompletionFrame(frames, encloseReturnRegions(passage, [reserve]), frame =>
    openGates(layout, frame).includes(gate) === expectedOpen && readMeter(frame, meter) === turns - 1);
  let settled: ReturnType<typeof observedSettledRegions>;
  let extra = '';
  let unresolved = false;
  let resolutionObservation: Readonly<Record<string, unknown>> | undefined;
  if (phase === 'stage_growth' || phase === 'advance_growth' || phase === 'prepare_route') {
    const size = choice.focus[0]?.area ?? 0;
    const candidates = readInhabitants(layout, second).filter(sprite => sprite.color === proposal.grower);
    const largest = Math.max(0, ...candidates.map(sprite => sprite.area));
    const leaders = candidates.filter(sprite => sprite.area === largest);
    const tracked = choice.focus[0], leader = leaders[0];
    // Measure the end of the turn, not the earlier frame where the latch
    // first moved. Never use the next choice as evidence for this return.
    if (tracked && leader && leaders.length === 1 && tracked.color === proposal.grower
      && readMeter(first, meter) === turns && readMeter(second, meter) === turns - 1) {
      const open = openGates(layout, second);
      const closed = choice.route.filter(step => !open.includes(step)).map(step => step.point);
      settled = observedSettledRegions(first, second, [
        { label: expectedOpen ? 'Opened passage' : 'Closed passage', box: passage },
        { label: 'Turn spent', box: reserve },
        { label: 'Previous size', box: tracked.box },
        { label: 'Largest piece after the turn', box: leader.box },
        { label: 'Reference', box: choice.threshold.box },
        ...closed.map(([x,y]) => ({ label: 'Closed on the route', box: [x,y,x,y] as NativeBox })),
      ]);
      if (settled) resolutionObservation = {
        schema: 'sic.compartment-progress.v1', beforeObservationRef: before.observation_ref,
        afterObservationRef: after.observation_ref, gate: gate.point, opened: open.includes(gate), floor: layout.floor,
        turnsBefore: turns, turnsAfter: turns - 1, slot: [spent, meter.row], pending: meter.pending, spent: meter.spent,
        largest: { box: leader.box, color: leader.color, area: leader.area }, closed,
      };
    }
    unresolved = largest <= size && phase !== 'prepare_route';
    extra = largest > size ? ` The largest piece in the tracked growth state now covers ${largest} pixels, up from ${size}.`
      : ' Growth is still unconfirmed.';
  } else if (phase === 'join_candidates' && choice.focus[0]) {
    const from = choice.focus[0].room;
    const prior = gateRegion(from, openGates(layout, first)), current = gateRegion(from, openGates(layout, second));
    const rooms = new Set(choice.focus.slice(1).map(sprite => sprite.room).filter(room => !prior.has(room) && current.has(room)));
    // Access to a compartment is observable without assuming contact, feeding
    // or a unique identity for two otherwise indistinguishable inhabitants.
    const measuredBefore = readMeter(first, meter), measuredAfter = readMeter(second, meter);
    if (rooms.size && expectedOpen && measuredBefore === turns && measuredAfter === turns - 1) {
      const tracked = choice.focus[0];
      const candidates = choice.focus.slice(1).filter(sprite => rooms.has(sprite.room));
      const identify = (rows: NativeRows) => readInhabitants(layout, rows)
        .filter(item => item.color === tracked.color && item.area === tracked.area);
      const original = identify(first), returned = identify(second);
      resolutionObservation = {
        schema: 'sic.growth-access-return.v1', kind: 'joined_compartments',
        beforeObservationRef: before.observation_ref, afterObservationRef: after.observation_ref,
        gate: gate.point, opened: true, turnsBefore: measuredBefore, turnsAfter: measuredAfter,
        priorRooms: [...prior], reachableRooms: [...current], targetRooms: [...rooms],
        targetsBefore: candidates.map(({ room, color, box }) => ({ room, color, box })),
        ...(original.length === 1 && returned.length === 1 ? {
          tracked: { color: tracked.color, from: original[0]!.box, to: returned[0]!.box },
        } : {}),
      };
    }
    if (rooms.size) extra = ` The measured passages now reach ${quantity(rooms.size, 'additional compartment')} where a targeted piece was seen before the click.`;
  } else if (phase === 'feed_route') {
    const count = (rows: NativeRows) => readInhabitants(layout, rows).filter(sprite => sprite.color === proposal.food).length;
    const prior = count(first), current = count(second);
    if (readMeter(first,meter)===turns && readMeter(second,meter)===turns-1
      && openGates(layout,second).includes(gate)===expectedOpen)
      resolutionObservation={schema:'sic.feed-count.v1',beforeRef:before.observation_ref,afterRef:after.observation_ref,
        point:gate.point, opened:expectedOpen, turns, prior, current, ink:proposal.food};
    unresolved = prior === current;
    extra = prior === current ? ` The visible resource count stayed at ${prior}. Feeding remains unconfirmed.`
      : ` The visible resource count changed from ${prior} to ${current}.`;
  }
  const observed = `The passage at ${gateLocation(gate)} ${expectedOpen ? 'opened' : 'closed'}. The reserve went from ${turns} to ${turns - 1} turns.${extra}`;
  return { events: [], reviewEvidence: observed,
    ...(resolutionObservation ? { resolutionObservation } : {}),
    ...(unresolved ? { resolutionFinding: { verdict: 'undecided' as const, observed } } : {}),
    ...(settled ? { resolutionAnimation: settled } : animation ? { resolutionAnimation: { ...animation, comparison: 'tracked_sites' as const, focus: [
      { label: expectedOpen ? 'Opened passage' : 'Closed passage', box: passage },
      { label: 'Turn spent', box: reserve },
    ] } } : {}) };
}

function observeCompartmentGate(calibration: Calibration, gate: Gate, producer: string, before: NativeObservation, after: NativeObservation,
  first: NativeRows, second: NativeRows): { calibration: Calibration; model?: Reusable } {
  const { layout, feeding, threshold } = calibration, population = readInhabitants(layout, first);
  if (after.levels_completed > before.levels_completed) {
    const reference = population.find(sprite => sprite.color === threshold);
    if (!feeding || !reference) return { calibration };
    const open = openGates(layout, first), region = gateRegion(reference.room, [...open, gate]);
    if (gateRegion(reference.room, open).size === region.size) return { calibration };
    const candidates = population.filter(sprite => sprite.color !== threshold && sprite.area === reference.area && region.has(sprite.room));
    if (candidates.length !== 1) return { calibration };
    return { calibration, model: { food: feeding.food, starter: feeding.starter, activated: feeding.activated, grower: candidates[0]!.color,
      threshold, completed: after.levels_completed, evidence: [feeding.ref, before.observation_ref, after.observation_ref] } };
  }
  if (!feeding && openGates(layout, second).includes(gate)) {
    const observed = learnFeeding(population, readInhabitants(layout, second), after.observation_ref);
    if (observed) return { calibration: { ...calibration, feeding: observed } };
  }
  if (openGates(layout, second).includes(gate)) {
    const encounter = learnEncounter(calibration, gate, first, second, before.observation_ref, after.observation_ref, producer);
    if (encounter) return { calibration: { ...calibration, encounter } };
  }
  return { calibration };
}

export type CompartmentAcquisition = { epoch: number; calibration: Calibration | null; model?: Reusable };

function measureCompartmentEncounter(model: Pick<Reusable, 'grower' | 'threshold'>, layout: CompartmentLayout, gate: Gate, first: NativeRows,
  focus?: Inhabitant) {
  const contents = readInhabitants(layout, first), references = contents.filter(sprite => sprite.color === model.threshold);
  const reference = references[0], open = openGates(layout, first);
  if (references.length !== 1 || !reference || open.includes(gate)) return;
  const isolated = gateRegion(reference.room, open), joined = gateRegion(reference.room, [...open, gate]);
  const candidates = contents.filter(sprite => sprite.color === model.grower && sprite.area >= reference.area
    && (!focus || sprite.box.every((value, index) => value === focus.box[index])));
  const candidate = candidates[0];
  if (candidates.length !== 1 || !candidate || isolated.has(candidate.room) || !joined.has(candidate.room)) return;
  const shape = inhabitantShape(first, candidate), target = inhabitantShape(first, reference);
  const matches = (rows: NativeRows) => {
    if (!openGates(layout, rows).includes(gate)) return false;
    const returned = readInhabitants(layout, rows), actors = returned.filter(sprite => sprite.color === model.grower
      && inhabitantShape(rows, sprite) === shape), targets = returned.filter(sprite => sprite.color === model.threshold);
    return actors.length === 1 && actors[0]!.room === reference.room && targets.length === 1
      && targets[0]!.box.every((value, index) => value === reference.box[index]) && inhabitantShape(rows, targets[0]!) === target;
  };
  return { candidate, reference, matches, joined, shape, target };
}

export function observeResolvedCompartment(proposal: Pick<Proposal, 'local' | 'grower' | 'choice'>,
  before: NativeObservation, after: NativeObservation, first: NativeRows,
  second: NativeRows, frames: readonly NativeRows[]) {
  const { local: { layout }, grower, choice } = proposal;
  const measured = measureCompartmentEncounter({ grower, threshold: choice.threshold.color }, layout, choice.gate, first, choice.focus[0]);
  if (!measured) return;
  const { candidate, reference, joined, shape, target } = measured, [gx, gy] = choice.gate.point;
  const available = new Set(publicCompletionFrames(before, after, second, frames));
  const regions = layout.rooms.filter(room => joined.has(room.index)).map(room => room.box);
  const bounds = encloseReturnRegions(candidate.box, [reference.box, [gx, gy, gx, gy], ...regions]);
  const priorLargest = Math.max(candidate.area, ...readInhabitants(layout, first)
    .filter(piece => piece.color === grower && joined.has(piece.room)).map(piece => piece.area));
  const encounter = (frame: NativeRows) => {
    if (!available.has(frame) || !openGates(layout, frame).includes(choice.gate)) return null;
    const participants = readInhabitants(layout, frame).filter(piece => joined.has(piece.room));
    const grown = participants.filter(piece => piece.color === grower && inhabitantShape(frame, piece) === shape);
    const isolated = participants.filter(piece => piece.color === reference.color && inhabitantShape(frame, piece) === target);
    if (grown.length === 1 && isolated.length === 1 && grown[0]!.room === isolated[0]!.room) return 'meeting';
    if (!participants.some(piece => piece.color === reference.color)
      && participants.filter(piece => piece.color === grower && piece.area > priorLargest).length === 1) return 'growth';
    return null;
  };
  const witness = observedCompletionFrame(frames, bounds, frame => encounter(frame) === 'meeting')
    ?? observedCompletionFrame(frames, bounds, frame => encounter(frame) === 'growth');
  const observed=(kind:string,frame:number)=>({schema:'sic.meeting.v1',kind,frame,gate:choice.gate.point,
    beforeRef:before.observation_ref,afterRef:after.observation_ref,grower,reference:reference.color});
  if (witness) return { events: [], resolutionCompletion: witness,
    resolutionObservation:observed(encounter(frames[witness.frameIndex]!)!,witness.frameIndex),
    reviewEvidence: encounter(frames[witness.frameIndex]!) === 'meeting'
      ? 'The winning animation shows the two pieces in the same compartment after the passage opens.'
      : 'The winning animation shows a larger piece of the growth color and the earlier reference piece is no longer visible in the connected area.' };
  const active = completionAnimationOnOldBoard(before, after, first, second, frames);
  const opening = observedCompletionFrame(active, bounds, frame => {
    if (!openGates(layout, frame).includes(choice.gate)) return false;
    const visible = readInhabitants(layout, frame);
    const grown = visible.filter(sprite => sprite.color === grower && joined.has(sprite.room) && inhabitantShape(frame, sprite) === shape);
    return visible.some(sprite => sprite.color === reference.color && sprite.box.every((value, axis) => value === reference.box[axis])
      && inhabitantShape(frame, sprite) === target)
      && grown.length === 1;
  });
  const passage = `The passage at column ${gx + 1}, row ${gy + 1}`;
  if (opening) return { events: [], resolutionCompletion: { ...opening, effectOnly: true as const },
    resolutionObservation:observed('access',opening.frameIndex),
    reviewEvidence: `${passage} opens in the animation while both tracked pieces are still visible. Their final contact remains unverified.` };
  return { events: [], resolutionObservation:observed('unverified',-1),
    reviewEvidence: 'The available images leave the predicted contact unverified.' };
}

function completedKnownEncounter(model: Reusable, layout: CompartmentLayout, gate: Gate,
  first: NativeRows, frames: readonly NativeRows[]): boolean {
  const observed = measureCompartmentEncounter(model, layout, gate, first);
  return !!observed && frames.some(observed.matches);
}

export function acquireCompartmentReturn(prior: CompartmentAcquisition | undefined, before: NativeObservation, after: NativeObservation,
  command: NativeCommand, first: NativeRows, second: NativeRows, frames: readonly NativeRows[] = []): CompartmentAcquisition | undefined {
  if (!clickInterface(before) || command.action_ref !== 'ACTION6') return prior;
  let local = prior;
  if (!local || local.epoch !== before.level_epoch) {
    const layout = measureCompartments(first), reference = layout && uniqueLargest(readInhabitants(layout, first));
    const knownReference = layout && prior?.model?.completed === before.levels_completed
      ? readInhabitants(layout, first).filter(sprite => sprite.color === prior.model!.threshold) : null;
    const threshold = knownReference?.length === 1 ? knownReference[0] : reference;
    local = { epoch: before.level_epoch, calibration: layout && threshold ? { layout, threshold: threshold.color } : null,
      ...(prior?.model ? { model: prior.model } : {}) };
  }
  if (!local.calibration) return local;
  const { layout } = local.calibration, { x, y } = command.data;
  if (x === undefined || y === undefined) return local;
  const gate = layout.gates.find(({ point: [gx, gy] }) => Math.abs(gx - x) <= 3 && Math.abs(gy - y) <= 3);
  if (!gate || openGates(layout, first).includes(gate)) return local;
  if (local.model?.completed === before.levels_completed) {
    const continued = continueRoleAfterPublicCompletion(local.model, before, after,
      after.levels_completed > before.levels_completed && completedKnownEncounter(local.model, layout, gate, first,
        publicCompletionFrames(before, after, second, frames)));
    return continued ? { ...local, model: continued } : local;
  }
  return { ...local, ...observeCompartmentGate(local.calibration, gate, clickAt(x,y), before, after, first, second) };
}

export function createSicVerifyCompartmentGrowth(): NativeFamily<Proposal> {
  let calibration: Calibration | null = null;
  let measuredEpoch: number | null = null;
  let model: Reusable | null = null;
  let local: Local | null = null;
  let meter: TurnMeter | null = null;
  let choose: NativeProgramHandle | undefined;
  return {
    id: compartmentGrowthId,
    async attachPrograms(registry) { choose = await registry.registerProgram(chooseLanding, {}, await landingModule()); },
    observePublicOutcome(before, after, command, first, second, frames = []) {
      if (!clickInterface(before) || command.action_ref !== 'ACTION6') return;
      if (measuredEpoch !== before.level_epoch) {
        measuredEpoch = before.level_epoch;
        const layout = measureCompartments(first);
        const knownReference = layout && model?.completed === before.levels_completed
          ? readInhabitants(layout, first).filter(sprite => sprite.color === model!.threshold) : null;
        const threshold = knownReference?.length === 1 ? knownReference[0] : layout && uniqueLargest(readInhabitants(layout, first));
        calibration = layout && threshold ? { layout, threshold: threshold.color } : null;
      }
      if (!calibration) return;
      const { layout } = calibration;
      const x = command.data.x, y = command.data.y;
      if (x === undefined || y === undefined) return;
      const gate = layout.gates.find(({ point: [gx, gy] }) => Math.abs(gx - x) <= 3 && Math.abs(gy - y) <= 3);
      if (!gate || openGates(layout, first).includes(gate)) return;
      if (model?.completed === before.levels_completed && after.levels_completed > before.levels_completed) {
        const continued = continueRoleAfterPublicCompletion(model, before, after, completedKnownEncounter(model, layout, gate, first,
          publicCompletionFrames(before, after, second, frames)));
        if (continued) model = continued;
        return;
      }
      if (!meter && before.level_epoch === after.level_epoch && openGates(layout, second).includes(gate)) {
        meter = learnMeter(layout, first, second, after.observation_ref);
      }
      const acquisition = observeCompartmentGate(calibration, gate, clickAt(x,y), before, after, first, second);
      calibration = acquisition.calibration;
      if (acquisition.model) model = acquisition.model;
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !clickInterface(observation)) return null;
      const reusable = model?.completed === observation.levels_completed ? model : null;
      const acquiring = !reusable && measuredEpoch === observation.level_epoch ? calibration : null;
      const encounter = acquiring && meter && readMeter(rows, meter) ? selectUnprovedEncounter(acquiring, rows, observation.observation_ref) : null;
      if (!reusable && !encounter) return null;
      const prior = local?.epoch === observation.level_epoch ? local : undefined;
      const layout = encounter ? acquiring!.layout : prior?.layout ?? measureCompartments(rows);
      if (!layout || prior?.stopped) return null;
      const turns = meter && readMeter(rows, meter);
      const timed = reusable && reusable.completed >= 2 && turns !== null
        ? selectTimedCompartment(layout, rows, reusable, Math.min(turns, remaining), prior?.clockGate, prior?.stagedGrowth) : null;
      const choice = encounter ?? timed ?? (reusable && selectCompartmentInteraction(layout, rows, reusable));
      if (!choice) return null;
      const { point: [x, y] } = choice.gate;
      const ref = observation.observation_ref;
      const timeRef = (timed || encounter) && meter ? [meter.ref] : [];
      const learned = reusable?.evidence ?? [acquiring!.feeding!.ref, acquiring!.encounter!.access.before, acquiring!.encounter!.ref];
      const evidence: [string, ...string[]] = [ref, ...new Set([...(prior?.evidence ?? []), ...learned, ...timeRef].filter(value => value !== ref))];
      const mode = execution?.reasoningMode ?? 'assimilation';
      const repeat = choice.phase === 'advance_encounter' && !!prior?.clockGate;
      const routeSupported = !encounter && !!prior && !repeat;
      const situation = { routeSupported, eligibleProbe: !routeSupported && !repeat, knownInteraction: repeat, mode };
      const strategy = repeat ? 'P02' : routeSupported ? 'P07' : 'P05';
      const decision = await choose?.run({ situation }, { signal: execution?.signal });
      if (decision?.result !== strategy) return null;
      const action = { action_ref: 'ACTION6', data: { x, y } };
      const target = await ObservedInputDomain.makeLocusWitness(observation, rows, [x, y], { reason: 'Repeated latch between two observed compartments', evidence });
      if (!target) return null;
      const parent = 'G_official_completion';
      const goal = { kind: encounter ? 'test_reachable_encounter' : 'enable_observed_autonomous_interaction', scope: ref.split(':revision:', 1)[0]!,
        subjects: choice.focus.map(sprite => sprite.box.join(',')), parentObjective: parent,
        satisfactionContract: encounter ? 'observe_encounter_return_without_assuming_completion' : 'growth_or_official_completion_observed' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = compartmentGrowthId + ':' + need.id;
      const reason = {
        encounter: 'Test the matching participants through a latch whose opening effect was observed. The outcome of their encounter is unknown.',
        connect: 'The size comparison supports testing an encounter. Open a route between the growing piece and the reference.',
        grow: 'Two growth candidates share a compartment. Open a remote gate and check whether the candidates change.',
        feed: 'Open access between the feeding group and the resources, keeping the larger sprite isolated.',
        feed_route: 'Open the next passage toward resources that the small sprites can reach.',
        join_candidates: 'Connect the groups so a growing sprite can reach other participants.',
        prepare_route: 'Prepare access to larger resources while allowing the growth group another turn.',
        stage_growth: 'Open the next passage to a reachable participant in the growing sprite’s approach. Check how each sprite changes.',
        advance_growth: 'Spend one turn without breaking access to the next participant. Check whether the growing sprite increases in size.',
        open_encounter: 'Connect the prepared route when the growing sprite reaches the required size.',
        advance_encounter: 'Pay for another turn through a gate that preserves access between the two sprites.',
      }[choice.phase];
      return { status: 'proposed', kind: compartmentGrowthId, local: prior ?? { epoch: observation.level_epoch, layout, evidence: [] },
        choice, needId: need.id, food: reusable?.food ?? acquiring!.feeding!.food,
        grower: reusable?.grower ?? acquiring!.encounter!.color, actions: [action],
        ...((timed || encounter) && meter && turns !== null ? { timing: { meter, turns } } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, steps: [{ action, point_binding: target, expected_after: null,
          resolutionExplanation: { ...explainCompartmentExperiment(choice, reason, turns, { layout, rows }), evidence,
            choice: compartmentGrowthChoiceRationale(choice, layout, rows, turns, evidence, learned) } }],
        sicSituationCard: { strategy, need: encounter ? 'Test an encounter made reachable by an observed opening' : 'Grow a sprite before opening access to the isolated reference', situation: reason,
          evidence, agenda: [], mode, triggerCard: chooseLanding, target: [x, y, x, y], focus: choice.focus.map(sprite => sprite.box),
          threshold: choice.threshold.box, ...(timed ? { turnsLeft: turns, gateOpens: timed.expectedOpen,
            plannedGates: timed.route.map(gate => { const [x, y] = gate.point; return [x, y, x, y]; }) } : {}) },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation },
        question: { reason, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: reason, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: reason, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: reason,
          preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, packet, observation) {
      const encounter = proposal.choice.phase === 'encounter';
      const current = encounter && calibration ? selectUnprovedEncounter(calibration, packet.frame_rows, observation.observation_ref) : null;
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref
        && (!encounter || !!current && current.gate.point.every((value, axis) => value === proposal.choice.gate.point[axis]));
      return { admitted, reason: admitted ? 'compartment_gate_bound' : 'compartment_observation_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const effect = assessCompartmentInteraction(proposal, first, second);
      return { matched: effect !== null, seal_prefix: true, reason: effect ?? 'compartment_interaction_unconfirmed' };
    },
    record(before, after, action, first, second, proposal, _index, frames) {
      const won = after.levels_completed > before.levels_completed;
      const completion = won ? observeResolvedCompartment(proposal, before, after, first, second, frames ?? []) : undefined;
      if (proposal.choice.phase === 'encounter') {
        this.observePublicOutcome!(before, after, action, first, second);
        if (calibration?.encounter) calibration.encounter = { ...calibration.encounter, attempted: true };
        return completion ?? { events: [] };
      }
      if (model?.completed === before.levels_completed && after.levels_completed > before.levels_completed) {
        model = continueRoleAfterPublicCompletion(model, before, after, true) ?? model;
      } else if (before.level_epoch === after.level_epoch) {
        const confirmed = assessCompartmentInteraction(proposal, first, second);
        const phase = proposal.choice.phase;
        const stagedGrowth = phase === 'stage_growth' || phase === 'advance_growth';
        local = { ...proposal.local, evidence: [...proposal.local.evidence, after.observation_ref].slice(-4),
          stopped: !confirmed, stagedGrowth: !!confirmed && stagedGrowth,
          ...(phase === 'advance_encounter' ? { clockGate: proposal.choice.gate } : {}) };
        if (confirmed === 'door_changed_and_turn_spent') return timedPassageReturn(proposal, first, second, frames ?? [], before, after);
        if (confirmed === 'gate_opened_and_observed_resource_consumed') return {
          events: [], reviewEvidence: 'The passage opened and the accessible resource count went down.',
        };
        if (confirmed === 'growth_observed_after_remote_gate_opening') return {
          events: [], reviewEvidence: 'The passage opened and the growing piece increased in size.',
        };
      }
      return completion ?? { events: [] };
    },
    state: () => ({ calibration, measuredEpoch, model, local, meter }),
    restore(state) {
      calibration = (state.calibration as Calibration | undefined) ?? null;
      measuredEpoch = (state.measuredEpoch as number | undefined) ?? null;
      model = (state.model as Reusable | undefined) ?? null;
      local = (state.local as Local | undefined) ?? null;
      meter = (state.meter as TurnMeter | undefined) ?? null;
    },
  };
}
