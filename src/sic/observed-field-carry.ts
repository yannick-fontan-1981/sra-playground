import { dependencyQuestion, isolatedControl, type ControlQuestion } from './control-questions.ts';
import { conversion, countBefore, protectReserve, type retainConversion } from './inner-voice-conversion.ts';
import { accessRisk, considerLoss, type AccessModel } from './inner-voice-access-loss.ts';
import { phasePlan } from './decision-phases.ts';
import { fieldCarryStepChoice } from './choice-field-carry-step.ts';
import type { NativeBox, NativeCommand, NativeObservation, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { firstSceneChange, observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { findCompositionFrontier } from './composition-frontier.ts';
import { findBridgeRoute, projectBridge, type BridgeChart, type BridgePose } from './field-bridge-route.ts';
import { findLinkedRoute } from './field-linked-route.ts';
import { objectRelations } from './object-composition.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { lostResourceCoverage } from './resource-reserve.ts';

type Profile = { phase: NativePoint; ink: number; floor: number; wall: number; radius: number };
type Direction = { delta: NativePoint; ref: string };
export type FieldCarryMemory = {
  profile: Profile; controls: Record<string, Direction>; tried: string[];
  body?: string; witness?: string; support?: string; supportAt?: Cell; supportRef?: string;
  mirror?: { action: string; ref: string; previewInk: number };
  contactRef?: string;
  mobile?: Record<string, string>;
  seenFloor?: Cell[];
  reflectedBodyRef?: string;
  releases?: Record<string, ReleaseResult>;
  acquired?: NonNullable<ReturnType<typeof retainConversion>>;
  gateReturns?: Record<Cell, Record<string, { closed: boolean; ref: string }>>;
};
type Cell = string;
type Pose = { actor: Cell; bodies: Cell[] };
type Marks = Record<Cell, number[]>;
type Gate = { at: Cell; marks: Cell[]; occupied: Cell[]; closed: boolean; opensWhenCovered: boolean;
  returns: Record<string, { closed: boolean; ref: string }>; optimistic?: true };
type Scene = Pose & {
  cells: Map<Cell, number[]>; floor: Set<Cell>; marks: Marks; exit: Cell; preview: Set<Cell>; supports: Set<Cell>;
  body?: string; gates: Gate[];
  mirrors: { at: Cell; arms: NativePoint[] }[]; other: Set<Cell>;
};
type Step = { action: NativeCommand; after: Pose | BridgePose };
export type FieldResourceLoss = { marks: Marks; dependencies: Cell[]; required: number; available: number; key: string };
export type FieldResourceConsumption = { marks: Marks; body: string; previousCount: number };
export type FieldCarryPlan = {
  memory: FieldCarryMemory; steps: Step[]; start: Pose | BridgePose; target: Cell; label: string;
  marks: Marks; evidence: string[]; observe: boolean; testControl?: true;
  inventory?: ControlQuestion;
  control?: { at: string; placement?: ControlQuestion; protected: NonNullable<ReturnType<typeof considerLoss>>[] };
  localRoute?: { purpose: 'hold_control' | 'leave_range' | 'test_control' | 'reach_reflection' | 'reach_exit'; commands: number };
  composition?: { key: string; signatures: string[]; target: readonly [Cell, Cell]; at?: number; opens?: Cell[];
    searches?: { kind: 'exit' | 'access' | 'interaction'; found: boolean; commands: number | null }[] };
  reflectiveRoute?: true;
  reflectionTrial?: true;
  routeGates?: Gate[];
  gateProbe?: true;
  bridge?: { key: string; probeAt?: number; linked?: true; canSpend?: boolean; controls?: readonly Cell[]; commands: number };
};

const pitch = 3;
const arms: NativePoint[] = [[0, -1], [0, 1], [-1, 0], [1, 0]];
const corners = [0, 2, 6, 8];
const axes = [1, 7, 3, 5];
const point = (cell: Cell) => cell.split(',').map(Number) as [number, number];
const shift = (cell: Cell, [dx, dy]: NativePoint, scale = pitch) => {
  const [x, y] = point(cell);
  return `${x + dx * scale},${y + dy * scale}`;
};
const stamp = (pixels: readonly number[]) => pixels.join(',');
const tile = (rows: NativeRows, x: number, y: number) => rows.slice(y, y + pitch).flatMap(row => row.slice(x, x + pitch));

function perimeter([x, y]: NativePoint, radius: number) {
  const size = 2 * radius * pitch + pitch - 1, left = x - radius * pitch, top = y - radius * pitch;
  const dots = new Set<string>();
  for (let offset = 0; offset <= size; offset += 2) {
    for (const [u, v] of [[left + offset, top], [left + offset, top + size], [left, top + offset], [left + size, top + offset]]) {
      dots.add(`${u},${v}`);
    }
  }
  return dots;
}

function subject(rows: NativeRows, known?: Profile) {
  let best: { actor: Cell; votes: number; profile: Profile } | undefined, tied = false;
  for (let y = known?.phase[1] ?? 0; y + pitch <= rows.length; y += known ? pitch : 1) {
    for (let x = known?.phase[0] ?? 0; x + pitch <= rows[0]!.length; x += known ? pitch : 1) {
      const ink = rows[y + 1]![x + 1]!;
      if (known && ink !== known.ink) continue;
      const pixels = tile(rows, x, y);
      if (axes.filter(i => pixels[i] === ink).length !== 3) continue;
      const floor = known?.floor ?? pixels[0]!;
      if (!known && (floor === ink || corners.some(i => pixels[i] !== floor))) continue;
      for (const radius of known ? [known.radius] : [1, 2, 3, 4]) {
        const dots = perimeter([x, y], radius);
        let visible = 0, votes = 0;
        for (const dot of dots) {
          const [u, v] = point(dot);
          if (rows[v]?.[u] === undefined) continue;
          visible++;
          if (rows[v]?.[u] === ink) votes++;
        }
        if (votes < Math.max(10, visible * .47)) continue;
        if (best && votes <= best.votes) {
          if (votes === best.votes) tied = true;
          continue;
        }
        best = { actor: `${x},${y}`, votes, profile: known ?? {
          phase: [x % pitch, y % pitch], ink, floor, wall: rows[0]![0]!, radius,
        } };
        tied = false;
      }
    }
  }
  if (!tied) return best;
}

function picture(rows: NativeRows, memory: FieldCarryMemory, knownMarks: Marks = {}): Scene | undefined {
  const role = subject(rows, memory.profile);
  if (!role) return;
  const { actor } = role, { phase, ink, floor, wall, radius } = memory.profile;
  const overlay = perimeter(point(actor), radius), cells = new Map<Cell, number[]>(), ground = new Set<Cell>([actor]);
  const bodies: Cell[] = [], marks = { ...knownMarks }, exits: Cell[] = [], other = new Set<Cell>();
  const preview = new Set<Cell>(), supports = new Set<Cell>();
  const mirrors: Scene['mirrors'] = [], gates: Scene['gates'] = [];
  const candidates = new Map<string, Cell[]>(), rawGates = new Map<Cell, number[]>();
  const covered = new Set<Cell>();
  const bodyPixels = memory.body?.split(',').map(Number);
  const supportRim = memory.support?.split(',')[0];
  for (let y = phase[1]; y + pitch <= rows.length; y += pitch) for (let x = phase[0]; x + pitch <= rows[0]!.length; x += pitch) {
    const cell = `${x},${y}`, raw = tile(rows, x, y);
    const overlaid = (i: number) => raw[i] === ink && raw[4] !== ink
      && overlay.has(`${x + i % pitch},${y + Math.floor(i / pitch)}`);
    const exposed = corners.filter(i => !overlaid(i)).map(i => raw[i]!);
    const underneath = exposed.length && exposed.every(value => value === exposed[0]) ? exposed[0]! : raw[4]!;
    const pixels = raw.map((value, i) => overlaid(i) ? underneath : value);
    cells.set(cell, pixels);
    if (cell === actor) {
      if (cell === memory.supportAt || supportRim !== undefined && corners.every(i => pixels[i] === Number(supportRim))) supports.add(cell);
      if (!supports.has(cell) && corners.every(index => pixels[index] === pixels[0]) && ![floor, wall, ink].includes(pixels[0]!)
        && !Object.values(marks).some(mark => mark[1] === pixels[0])) {
        marks[cell] ??= pixels.map((_, index) => corners.includes(index) ? floor : pixels[0]!);
      }
      if (marks[cell]) covered.add(cell);
      continue;
    }
    const key = stamp(pixels), rim = pixels[0]!, center = pixels[4]!;
    const accent = axes.map(i => pixels[i]!).find(color => color !== rim && color !== floor && color !== ink
      && axes.filter(i => pixels[i] === color).length === 3);
    if (accent !== undefined && corners.every(i => pixels[i] === rim) && ![wall, floor, ink].includes(rim)) {
      rawGates.set(cell, pixels);
      if (center === accent) marks[cell] = pixels.map((_, i) => corners.includes(i) ? floor : i === 4 ? accent : rim);
      continue;
    }
    const bodyCore = bodyPixels && pixels.every((value, i) => corners.includes(i) || value === bodyPixels[i]);
    if (bodyCore && !marks[cell] && corners.every(i => pixels[i] === rim) && ![bodyPixels[0], floor, wall, ink].includes(rim)) {
      marks[cell] = pixels.map((_, i) => corners.includes(i) ? floor : rim);
    }
    if (bodyCore && (key === memory.body || marks[cell])) {
      bodies.push(cell); ground.add(cell); continue;
    }
    if (marks[cell] && corners.filter(i => pixels[i] === marks[cell]![1]).length >= 3
      && corners.every(i => [marks[cell]![1], marks[cell]![4]].includes(pixels[i]!))) {
      covered.add(cell); other.add(cell); ground.add(cell); continue;
    }
    if (marks[cell] && axes.every(i => pixels[i] === marks[cell]![i]) && pixels[4] === marks[cell]![4]) {
      ground.add(cell); continue;
    }
    if (memory.support === key) { supports.add(cell); ground.add(cell); continue; }
    if (center === memory.mirror?.previewInk && rim !== center && axes.every(i => pixels[i] === center)
      && corners.every(i => pixels[i] === rim)) {
      if (rim === floor) { preview.add(cell); ground.add(cell); }
      else cells.set(cell, pixels.map(() => rim));
      continue;
    }
    if (pixels.every(value => value === center)) {
      if (center === floor || center === memory.mirror?.previewInk && memory.seenFloor?.includes(cell)) ground.add(cell);
      continue;
    }
    if (pixels.every((value, i) => i === 4 || value === rim) && rim !== floor && rim !== wall) {
      if (rim === memory.mirror?.previewInk) {
        if (center === floor || memory.seenFloor?.includes(cell)) ground.add(cell);
      } else if (center === floor) { exits.push(cell); ground.add(cell); }
      else {
        candidates.set(key, [...candidates.get(key) ?? [], cell]);
        rawGates.set(cell, pixels);
      }
      continue;
    }
    if (corners.every(i => pixels[i] === floor) && axes.every(i => pixels[i] === pixels[1]) && pixels[1] !== floor) {
      if (center === pixels[1] && !marks[cell] && (memory.mirror === undefined || center === memory.mirror.previewInk)) preview.add(cell);
      else marks[cell] = pixels;
      ground.add(cell); continue;
    }
    let mirror: NativePoint[] | undefined;
    for (const slash of [false, true]) {
      const diagonal = slash ? [2, 4, 6] : [0, 4, 8];
      const half = slash ? [0, 1, 3] : [1, 2, 5], peer = slash ? [5, 7, 8] : [3, 6, 7];
      if (!diagonal.every(i => pixels[i] === center) || !half.every(i => pixels[i] === pixels[half[0]!])
        || !peer.every(i => pixels[i] === pixels[peer[0]!]) || pixels[half[0]!] === pixels[peer[0]!]
        || ![pixels[half[0]!], pixels[peer[0]!]].includes(floor)) continue;
      const clear = pixels[half[0]!] === floor ? half : peer;
      mirror = arms.filter((_, i) => clear.includes(axes[i]!));
    }
    if (mirror?.length === 2) mirrors.push({ at: cell, arms: mirror });
    else if (corners.every(i => pixels[i] === rim) && rim !== floor) rawGates.set(cell, pixels);
    else other.add(cell);
  }
  if (!mirrors.length) for (const cell of preview) marks[cell] = cells.get(cell)!;
  const family = [...candidates].filter(([, at]) => at.length >= 2);
  const body = memory.body ?? (family.length === 1 ? family[0]![0] : undefined);
  if (!memory.body && body) for (const cell of candidates.get(body) ?? []) { bodies.push(cell); ground.add(cell); }
  for (const [pattern, at] of candidates) if (pattern !== body) for (const cell of at) other.add(cell);
  for (const [at, pixels] of rawGates) if (marks[at] && pixels[4] !== floor && pixels[4] !== marks[at]![4]) covered.add(at);
  for (const [at, pixels] of rawGates) {
    if (bodies.includes(at)) continue;
    const rim = pixels[0]!, center = pixels[4]!;
    const barrierShape = center === floor && axes.every(i => pixels[i] === floor)
      || center !== floor && center !== rim && axes.every(i => pixels[i] === rim);
    const match = Object.keys(marks).filter(cell => {
      const mark = marks[cell]!;
      const linkedPiston = axes.filter(i => pixels[i] === mark[4]).length >= 3;
      const linkedBarrier = mark[4] === mark[1] && barrierShape;
      return rim === mark[1] && (linkedPiston || linkedBarrier);
    });
    const linkedGroup = match.length > 1 && match.every(cell => marks[cell]![4] === marks[match[0]!]![4]);
    if (match.length === 1 || linkedGroup) {
      const occupied = match.filter(mark => covered.has(mark) || bodies.includes(mark));
      const previewInk = memory.mirror?.previewInk;
      const showsLanding = center === previewInk && axes.some(i => pixels[i] === previewInk);
      if (showsLanding) preview.add(at);
      const closed = center !== floor && !showsLanding && (!marks[at] || center !== marks[at]![4]);
      gates.push({ at, marks: match.sort(), occupied, closed,
        opensWhenCovered: barrierShape && match.length > 1 || closed !== (occupied.length === match.length),
        returns: memory.gateReturns?.[at] ?? {} });
      other.delete(at);
      ground.add(at);
    } else other.add(at);
  }
  if (exits.length !== 1) return;
  return { actor, bodies, cells, floor: ground, marks, exit: exits[0]!, gates, mirrors, other, preview, supports, ...(body ? { body } : {}) };
}

function newSupport(a: Scene, b: Scene, memory: FieldCarryMemory) {
  if (a.bodies.length <= b.bodies.length) return;
  const { floor, wall } = memory.profile, known = memory.support;
  const vanished = a.bodies.filter(cell => !b.bodies.includes(cell));
  const candidates = [...b.other, ...b.supports].filter(cell => {
    const before = a.cells.get(cell)!;
    const underlying = before[4]!;
    const visibleTerrain = before.every((value, index) => index === 4 || value === underlying || value === memory.mirror?.previewInk);
    return !a.supports.has(cell) && underlying !== floor && underlying !== wall && visibleTerrain
      && (known === stamp(b.cells.get(cell)!) || arms.some(delta => vanished.includes(shift(cell, delta))));
  });
  if (candidates.length === 1 || known && candidates.length > 1 && candidates.every(cell => stamp(b.cells.get(cell)!) === known)) {
    return { support: stamp(b.cells.get(candidates[0]!)!), supportAt: candidates[0]! };
  }
}

type ReleaseResult = { before: string; source: string; active: boolean | null };

function releasedCondition(
  controls: readonly string[],
  site: string,
  effect: string,
  operation: string,
  first: Pose,
  last: Pose,
) {
  const holder = (p: Pose, at: string) =>
    p.actor === at ? 'actor' : p.bodies.includes(at) ? 'weight' : 'empty';
  const changes = [...controls]
    .sort()
    .map((control) => ({ site: control, before: holder(first, control), after: holder(last, control) }));
  if (!isolatedControl(site, effect, changes, false)) return;
  return JSON.stringify([effect, site, operation, changes]);
}

// Do not mistake a closed initial state for a closure on release. Learn
// only from removing one occupant while the other settings remain stable.
function observedReleases(first: Scene, last: Scene, operation: string, before: string, after: string) {
  const readings: { key: string; value: ReleaseResult }[] = [];
  if (!before || before === after || !after) return readings;
  for (const gate of first.gates) {
    if (gate.closed || gate.at === first.actor || first.bodies.includes(gate.at)) continue;
    const next = last.gates.find((g) => g.at === gate.at && g.marks.join(';') === gate.marks.join(';'));
    if (!next || last.actor === gate.at || last.bodies.includes(gate.at)) continue;
    for (const control of gate.occupied) {
      const key = releasedCondition(Object.keys(first.marks), control, gate.at, operation, first, last);
      if (key) readings.push({ key, value: { before, source: after, active: !next.closed } });
    }
  }
  return readings;
}

export function observeFieldCarry(memory: FieldCarryMemory | undefined, before: NativeRows, after: NativeRows,
  action: NativeCommand, ref: string, available: readonly string[], marks?: Marks, beforeRef?: string): FieldCarryMemory | undefined {
  if (available.length < 4 || available.length > 5) return memory;
  const role = subject(before, memory?.profile);
  if (!role) return memory;
  const prior = memory ?? { profile: role.profile, controls: {}, tried: [] };
  const next = subject(after, prior.profile);
  if (!next) return memory;
  const a = picture(before, prior, marks);
  if (!a) return memory;
  const b = picture(after, a.body ? { ...prior, body: a.body } : prior, a.marks);
  if (!b) return memory;
  const [x, y] = point(a.actor), [u, v] = point(b.actor);
  const moved: NativePoint = [(u - x) / pitch, (v - y) / pitch];
  const direction = arms.find(([dx, dy]) => dx === moved[0] && dy === moved[1]);
  const face = axes.findIndex(i => b.cells.get(b.actor)?.[i] !== role.profile.ink);
  const turned = face >= 0 && axes[face] !== axes.find(i => a.cells.get(a.actor)?.[i] !== role.profile.ink);
  const indicated = direction ?? (a.actor === b.actor && turned ? arms[face] : undefined);
  const controls = indicated ? { ...prior.controls, [action.action_ref]: { delta: indicated, ref } } : prior.controls;
  const transported = direction && a.body && a.bodies.some(cell => !b.bodies.includes(cell) && b.bodies.includes(shift(cell, direction))
    && point(cell).every((coordinate, i) => Math.abs(coordinate - point(a.actor)[i]!) <= prior.profile.radius * pitch));
  const mobile = { ...prior.mobile };
  if (direction) for (const signature of movableMotifs(a, prior)) {
    if (mobile[signature]) continue;
    const oldCells = motifCells(a, before, prior.profile, signature), newCells = motifCells(b, after, prior.profile, signature);
    if (oldCells.some(cell => {
      const to = shift(cell, direction);
      return !newCells.includes(cell) && !oldCells.includes(to) && newCells.includes(to)
        && point(cell).every((coordinate, i) => Math.abs(coordinate - point(a.actor)[i]!) <= prior.profile.radius * pitch);
    })) mobile[signature] = ref;
  }
  const created = newSupport(a, b, prior);
  const releases = { ...prior.releases };
  if (beforeRef)
    for (const { key, value } of observedReleases(a, b, action.action_ref, beforeRef, ref)) {
      const old = releases[key];
      if (!old) releases[key] = value;
      else if (old.active !== value.active) releases[key] = { ...value, active: null };
    }
  const gateReturns = { ...prior.gateReturns };
  for (const gate of b.gates) {
    if (gate.marks.length < 2) continue;
    const key = gate.occupied.slice().sort().join(';'), returned = gateReturns[gate.at] ?? {};
    if (returned[key]?.closed !== gate.closed) gateReturns[gate.at] = { ...returned, [key]: { closed: gate.closed, ref } };
  }
  const reflected = !direction && a.actor !== b.actor && a.preview.has(b.actor);
  const reflectedBody = action.action_ref === prior.mirror?.action && a.bodies.length === b.bodies.length
    && a.bodies.some(cell => !b.bodies.includes(cell));
  const seenFloor = a.mirrors.length && a.gates.length ? [...new Set([...prior.seenFloor ?? [],
    ...[a, b].flatMap(scene => [...scene.floor].filter(cell => !scene.supports.has(cell)))])] : prior.seenFloor;
  return { ...prior, controls, tried: [...new Set([...prior.tried, action.action_ref])],
    ...(Object.keys(mobile).length ? { mobile } : {}),
    ...(transported && a.body ? { body: a.body, witness: prior.witness ?? ref } : {}),
    ...(created ? { ...created, supportRef: ref } : {}),
    ...(reflected ? { mirror: { action: action.action_ref, ref, previewInk: a.cells.get(b.actor)![4]! } } : {}),
    ...(reflectedBody && !prior.reflectedBodyRef ? { reflectedBodyRef: ref } : {}),
    ...(seenFloor ? { seenFloor } : {}),
    ...(Object.keys(releases).length ? { releases } : {}),
    ...(Object.keys(gateReturns).length ? { gateReturns } : {}) };
}

const occupiedMarks = (gate: Gate, pose: Pose) => gate.marks.filter(mark => pose.actor === mark || pose.bodies.includes(mark));
const gateAllows = (gate: Gate, pose: Pose) => {
  const occupied = occupiedMarks(gate, pose);
  const witness = gate.returns[occupied.join(';')];
  if (witness) return !witness.closed;
  const covered = gate.optimistic ? occupied.length > 0 : occupied.length === gate.marks.length;
  return covered === gate.opensWhenCovered;
};
const gateOpen = (scene: Scene, pose: Pose, cell: Cell) => scene.gates.every(gate => gate.at !== cell || gateAllows(gate, pose));

function project(scene: Scene, pose: Pose, memory: FieldCarryMemory, direction: NativePoint): Pose | undefined {
  const open = (cell: Cell) => scene.floor.has(cell) && gateOpen(scene, pose, cell);
  const actor = shift(pose.actor, direction);
  if (!open(actor)) return;
  const origin = point(pose.actor);
  const inScope = (cell: Cell) => point(cell).every((coordinate, i) => Math.abs(coordinate - origin[i]!) <= memory.profile.radius * pitch);
  const unmeasuredWater = (cell: Cell) => {
    const pixels = scene.cells.get(cell);
    return !scene.floor.has(cell) && pixels && pixels[0] !== memory.profile.wall
      && pixels[0] !== memory.profile.floor && pixels.every(ink => ink === pixels[0]);
  };
  if (pose.bodies.some(cell => inScope(cell) && unmeasuredWater(shift(cell, direction)))) return;
  const moving = new Set(pose.bodies.filter(cell => inScope(cell) && open(shift(cell, direction))));
  const blocked = (cell: Cell) => pose.bodies.includes(cell) && !moving.has(cell);
  let changed = true;
  while (changed) {
    changed = false;
    for (const cell of moving) {
      const landing = shift(cell, direction);
      if (blocked(landing)) { moving.delete(cell); changed = true; }
    }
  }
  if (blocked(actor)) return;
  for (const cell of scene.supports) {
    if (cell !== pose.actor && cell !== actor && inScope(cell) && unmeasuredWater(shift(cell, direction))) return;
  }
  return { actor, bodies: pose.bodies.map(cell => moving.has(cell) ? shift(cell, direction) : cell) };
}

function projectReflection(scene: Scene, pose: Pose, wall: number, openWater?: ReadonlySet<Cell>): Pose | undefined {
  const clear = (cell: Cell) => {
    const pixels = scene.cells.get(cell);
    return gateOpen(scene, pose, cell) && (scene.floor.has(cell) || openWater?.has(cell)
      || pixels && pixels[0] !== wall && pixels.every(v => v === pixels[0]));
  };
  const occupants = new Set([pose.actor, ...pose.bodies]), transfers = new Map<Cell, Cell>(), rayCells = new Set<Cell>();
  for (const mirror of scene.mirrors) for (const [index, from] of mirror.arms.entries()) {
    const to = mirror.arms[1 - index]!, source: Cell[] = [];
    for (let distance = 1; distance <= 20; distance++) {
      const origin = shift(mirror.at, from, distance * pitch);
      if (!clear(origin)) break;
      source.push(origin);
      if (!occupants.has(origin)) continue;
      const destination = shift(mirror.at, to, distance * pitch);
      if (!scene.floor.has(destination) || transfers.has(origin) && transfers.get(origin) !== destination) return;
      for (let step = 1; step <= distance; step++) {
        const crossed = shift(mirror.at, to, step * pitch);
        if (!clear(crossed)) return;
        rayCells.add(crossed);
      }
      source.forEach(cell => rayCells.add(cell));
      transfers.set(origin, destination);
      break;
    }
  }
  if (!transfers.size || new Set(transfers.values()).size !== transfers.size
    || [...rayCells].some(cell => occupants.has(cell) && !transfers.has(cell))) return;
  const after = { actor: transfers.get(pose.actor) ?? pose.actor, bodies: pose.bodies.map(cell => transfers.get(cell) ?? cell) };
  if ([after.actor, ...after.bodies].some(cell => !gateOpen(scene, after, cell))) return;
  return after;
}

function fieldSuccessors(scene: Scene, pose: Pose, memory: FieldCarryMemory, inputs: readonly NativeCommand[]) {
  return inputs.flatMap(action => {
    const direction = memory.controls[action.action_ref];
    const after = direction ? project(scene, pose, memory, direction.delta)
      : action.action_ref === memory.mirror?.action ? projectReflection(scene, pose, memory.profile.wall) : undefined;
    return after && [after.actor, ...after.bodies].every(cell => gateOpen(scene, after, cell)) ? [{ action, after }] : [];
  });
}

function onStableGround(scene: Scene) {
  return { ...scene, floor: new Set([...scene.floor].filter(cell => !scene.supports.has(cell))), supports: new Set<Cell>() };
}

function soloExitRoute(scene: Scene, memory: FieldCarryMemory, inputs: readonly NativeCommand[], optimisticSupports = false) {
  const stable = onStableGround(scene);
  const { floor, wall } = memory.profile;
  const water = [...scene.cells].filter(([cell, pixels]) => scene.supports.has(cell)
    || pixels[4] !== floor && pixels[4] !== wall && pixels.every(value => value === pixels[4])).map(([cell]) => cell);
  // Treat supports as available at any visible water site when ruling out a bypass. A single
  // support cannot serve two consecutive water positions in one move.
  const assumed = optimisticSupports && scene.supports.size
    ? { ...stable, floor: new Set([...stable.floor, ...water]) } : stable;
  return findCompositionFrontier<Pose, NativeCommand>({
    start: { actor: scene.actor, bodies: [] }, key: pose => pose.actor, depth: assumed.floor.size, limit: assumed.floor.size + 1,
    successors: pose => fieldSuccessors(assumed, pose, memory, inputs).filter(step =>
      !optimisticSupports || scene.supports.size !== 1 || stable.floor.has(pose.actor) || stable.floor.has(step.after.actor)),
    isComposition: (_, after) => after.actor === scene.exit,
  });
}

export function observeFieldConsumption(previous: FieldCarryMemory, before: NativeRows, marks?: Marks): FieldResourceConsumption | undefined {
  const scene = previous.body && picture(before, previous, marks);
  if (scene && scene.bodies.length) return { marks: scene.marks, previousCount: scene.bodies.length, body: previous.body! };
}

function fieldAfterConsumption(consumption: FieldResourceConsumption, current: FieldCarryMemory, rows: NativeRows,
  available: readonly string[], marks?: Marks) {
  if (consumption.body !== current.body
    || available.some(action => !current.controls[action] && action !== current.mirror?.action)) return;
  const observed = picture(rows, current, { ...consumption.marks, ...marks });
  if (!observed || consumption.previousCount <= observed.bodies.length || observed.other.size
    || observed.mirrors.length && !current.mirror) return;
  return observed;
}

export function assessFieldResourceLoss(consumption: FieldResourceConsumption, current: FieldCarryMemory,
  rows: NativeRows, available: readonly string[], marks?: Marks): FieldResourceLoss | undefined {
  const linked = assessLinkedResourceLoss(consumption, current, rows, available, marks);
  if (linked) return linked;
  const observed = fieldAfterConsumption(consumption, current, rows, available, marks);
  if (!observed) return;
  const inputs = available.map(action_ref => ({ action_ref, data: {} }));
  const reachable = (gates: Gate[]) => !!soloExitRoute({ ...observed, gates }, current, inputs, true);
  const positive = observed.gates.filter(gate => gate.opensWhenCovered);
  const independent = observed.gates.filter(gate => !gate.opensWhenCovered);
  if (!positive.length || !reachable(independent)) return;
  const groups = new Map<string, Gate[]>();
  for (const gate of positive) {
    const key = gate.marks.join(';');
    groups.set(key, [...groups.get(key) ?? [], { ...gate, optimistic: true }]);
  }
  const dependencies = [...new Set([...groups.values()].filter(gates =>
    !reachable([...independent, ...gates])).flatMap(gates => gates[0]!.marks))];
  const before = Array.from({ length: consumption.previousCount }, (_, index) => index);
  const after = before.slice(0, observed.bodies.length);
  // Separately necessary controls can share a resource in sequence. This observation proves a
  // lower bound of one assignment, even when more than one control is necessary.
  const deficit = lostResourceCoverage(dependencies.slice(0, 1), before, after, () => true);
  if (!deficit) return;
  return { marks: observed.marks, dependencies, key: JSON.stringify([...dependencies].sort()), ...deficit };
}

export function planFieldRecoveryProbe(consumption: FieldResourceConsumption, memory: FieldCarryMemory, rows: NativeRows,
  inputs: readonly NativeCommand[], ref: string, remaining: number, marks?: Marks): FieldCarryPlan | undefined {
  const scene = fieldAfterConsumption(consumption, memory, rows, inputs.map(action => action.action_ref), marks);
  if (!scene || scene.bodies.length || remaining < 1) return;
  const unknownGates = scene.gates.filter(gate => gate.opensWhenCovered && gate.marks.length > 1);
  if (!unknownGates.length) return;
  const route = soloExitRoute({ ...scene, gates: scene.gates.map(gate =>
    unknownGates.includes(gate) ? { ...gate, optimistic: true } : gate) }, memory, inputs);
  if (!route) return;
  const probe = route.findIndex(({ after }) => unknownGates.some(gate => {
    const occupied = occupiedMarks(gate, after);
    return occupied.length > 0 && !gate.returns[occupied.join(';')];
  }));
  if (probe < 0) return;
  const steps = route.slice(0, Math.min(probe + 1, maximumCommittedActions, remaining));
  const evidence = [...new Set([ref, ...Object.values(memory.controls).map(move => move.ref),
    ...(memory.mirror ? [memory.mirror.ref] : []), ...unknownGates.flatMap(gate => Object.values(gate.returns).map(result => result.ref))])];
  return { memory, start: { actor: scene.actor, bodies: [] }, steps, target: route[probe]!.after.actor, marks: scene.marks,
    label: 'Test whether the controller alone can supply the missing access condition',
    evidence, observe: false, reflectiveRoute: true, gateProbe: true };
}

export function fieldResourceRestored(memory: FieldCarryMemory, rows: NativeRows, loss: FieldResourceLoss) {
  const scene = picture(rows, memory, loss.marks);
  return !!scene && scene.bodies.length >= loss.required;
}

function mirrorLanding(scene: Scene, pose: Pose, wall: number) {
  const clear = (cell: Cell) => {
    const pixels = scene.cells.get(cell);
    return scene.floor.has(cell) || pixels && pixels[0] !== wall && pixels.every(ink => ink === pixels[0]);
  };
  for (const mirror of scene.mirrors) for (const [index, from] of mirror.arms.entries()) {
    const to = mirror.arms[1 - index]!;
    for (let distance = 1; distance <= 20; distance++) {
      const origin = shift(mirror.at, from, pitch * distance), destination = shift(mirror.at, to, pitch * distance);
      if (!clear(origin) || !clear(destination) || pose.bodies.includes(origin) || pose.bodies.includes(destination)) break;
      if (origin === pose.actor && scene.floor.has(destination)) return destination;
    }
  }
}

function exitRegion(scene: Scene) {
  const visited = new Set([scene.exit]), queue = [scene.exit];
  for (const cell of queue) for (const delta of arms) {
    const next = shift(cell, delta);
    if (scene.floor.has(next) && !visited.has(next)) { visited.add(next); queue.push(next); }
  }
  return visited;
}

function isControlReturn(plan: FieldCarryPlan, before: NativeRows, after: NativeRows, index: number) {
  const a = picture(before, plan.memory, plan.marks), b = picture(after, plan.memory, plan.marks);
  return !!a && !!b && b.actor === plan.steps[index]!.after.actor && !!newSupport(a, b, plan.memory);
}

const adjacent = (a: Cell, b: Cell) => arms.some(delta => shift(a, delta) === b);

function motifCells(scene: Scene, rows: NativeRows, profile: Profile, signature: string) {
  const pixels = signature.split(',').map(Number);
  const overlay = perimeter(point(scene.actor), profile.radius);
  return [...scene.other].filter(cell => {
    if (stamp(scene.cells.get(cell)!) === signature) return true;
    const [x, y] = point(cell);
    const visible = tile(rows, x, y);
    return visible[4] === pixels[4] && visible.every((value, index) => value === pixels[index]
      || !!scene.marks[cell] && corners.includes(index)
      || value === profile.ink && overlay.has(`${x + index % pitch},${y + Math.floor(index / pitch)}`));
  });
}

function assignedMotifs(scene: Scene, rows: NativeRows, profile: Profile, signatures: string[]) {
  const matches = signatures.map(signature => motifCells(scene, rows, profile, signature));
  return matches.map((cells, index) => cells.filter(cell => stamp(scene.cells.get(cell)!) === signatures[index]
    || matches.every((peers, other) => other === index || !peers.includes(cell))));
}

function withMotifs(scene: Scene, rows: NativeRows, profile: Profile, signatures: string[]): Scene {
  const peers = assignedMotifs(scene, rows, profile, signatures).flat();
  return { ...scene, bodies: [...scene.bodies, ...peers], floor: new Set([...scene.floor, ...peers]) };
}

function movableMotifs(scene: Scene, memory: FieldCarryMemory) {
  return [...new Set([...Object.keys(memory.mobile ?? {}), ...[...scene.other].flatMap(cell => {
    const pixels = scene.cells.get(cell)!;
    return scene.marks[cell] ? [] : [stamp(pixels)];
  })])];
}

function planObjectComposition(scene: Scene, rows: NativeRows, memory: FieldCarryMemory,
  moves: { action: NativeCommand; delta: NativePoint }[], evidence: string[], remaining: number, rejected: readonly string[]) {
  if (moves.length < 2 || remaining < 1) return;
  const signatures = movableMotifs(scene, memory);
  const groups = assignedMotifs(scene, rows, memory.profile, signatures);
  const projected = withMotifs(scene, rows, memory.profile, signatures);
  const start = { actor: scene.actor, bodies: projected.bodies };
  if (!start.bodies.length || projected.bodies.slice(scene.bodies.length).some(cell => adjacent(scene.actor, cell))) return;
  const families = [...scene.bodies.map(() => memory.body ?? 'observed-body'),
    ...groups.flatMap((cells, index) => cells.map(() => signatures[index]!))];
  const fixed = [...new Set([...Object.keys(scene.marks), ...scene.supports, ...scene.mirrors.map(mirror => mirror.at),
    ...scene.gates.map(gate => gate.at)])];
  const bindings = [
    ...families.map((signature, index) => ({ id: JSON.stringify([signature, families.slice(0, index).filter(other => other === signature).length]),
      movable: true, cell: (positions: readonly Cell[]) => positions[index] })),
    ...fixed.map(cell => ({ id: cell, movable: false, cell: () => cell })),
  ];
  const relations = objectRelations(bindings, adjacent).filter(relation => !rejected.includes(relation.id) && !relation.cells(start.bodies));
  const activeMarks = new Set(scene.gates.filter(gate => gate.opensWhenCovered).flatMap(gate => gate.marks));
  const isAccess = (cells: readonly [Cell, Cell] | undefined) => !!cells && cells[0] === cells[1] && activeMarks.has(cells[0]);
  const threatens = (pose: Pose) => pose.bodies.slice(scene.bodies.length).some(cell => adjacent(pose.actor, cell));
  const lostPlacement = (before: Pose, after: Pose) => before.bodies.some(cell => scene.marks[cell] && !after.bodies.includes(cell));
  const newMobileContact = (before: Pose, after: Pose) => after.bodies.some((cell, left) =>
    after.bodies.some((right, index) => left < index && index >= scene.bodies.length && adjacent(cell, right)
      && !adjacent(before.bodies[left]!, before.bodies[index]!)));
  const newAccess = (before: Pose, after: Pose) => after.bodies.some(cell => activeMarks.has(cell) && !before.bodies.includes(cell));
  const searches: NonNullable<NonNullable<FieldCarryPlan['composition']>['searches']> = [];
  const search = (kind: 'exit' | 'access' | 'interaction') => {
    const path = findCompositionFrontier({
      start, key: pose => `${pose.actor}|${pose.bodies.join(';')}`, depth: remaining, limit: 18_000,
      successors: pose => moves.flatMap(({ action, delta }) => {
        const after = project(projected, pose, memory, delta);
        if (!after || threatens(after) || after.actor !== scene.exit && lostPlacement(pose, after)
          || kind === 'exit' && (newMobileContact(pose, after) || newAccess(pose, after))) return [];
        return [{ action, after }];
      }),
      isComposition: (_, after) => kind === 'exit' ? after.actor === scene.exit : relations.some(relation => {
        const pair = relation.cells(after.bodies);
        return kind === 'access' ? isAccess(pair) : !!pair;
      }),
    });
    searches.push({ kind, found: !!path, commands: path?.length ?? null });
    if (!path) return;
    const steps = path.slice(0, maximumCommittedActions), last = path.at(-1)!;
    const relation = relations.find(relation => kind === 'access' ? isAccess(relation.cells(last.after.bodies))
      : !!relation.cells(last.after.bodies));
    const pair = relation?.cells(last.after.bodies);
    if (kind !== 'exit' && (!relation || !pair)) return;
    const opens = kind === 'access' ? scene.gates.filter(gate => gate.marks.includes(pair![0]) && gate.opensWhenCovered
      && gateAllows(gate, last.after)).map(gate => gate.at) : [];
    return { memory, start, steps, target: kind === 'exit' ? scene.exit : pair![1],
      label: kind === 'exit' ? 'Reach the exit while preserving the observed object placement'
        : kind === 'access' ? 'Compose two observed objects to test access'
          : 'Test a reachable composition of two observed objects',
      marks: scene.marks, evidence, observe: false, composition: {
        searches: [...searches],
        signatures, key: kind === 'exit' ? 'exit:' + scene.exit : relation!.id, target: pair ?? [scene.exit, scene.exit],
        ...(kind !== 'exit' && steps.length === path.length ? { at: steps.length - 1 } : {}),
        ...(opens.length ? { opens } : {}),
      } } satisfies FieldCarryPlan;
  };
  return (!rejected.includes('exit:' + scene.exit) ? search('exit') : undefined)
    ?? (activeMarks.size ? search('access') : undefined) ?? search('interaction');
}

function planPreservingReflection(scene: Scene, memory: FieldCarryMemory, inputs: readonly NativeCommand[], evidence: string[], remaining: number): FieldCarryPlan | undefined {
  const pulse = inputs.find(action => action.action_ref === memory.mirror?.action);
  if (!pulse || !scene.mirrors.length || !scene.gates.some(gate => gate.opensWhenCovered)
    || !scene.bodies.length && !memory.reflectedBodyRef || scene.other.size) return;
  const start = { actor: scene.actor, bodies: scene.bodies };
  const route = findCompositionFrontier({
    start, key: pose => `${pose.actor}|${[...pose.bodies].sort().join(';')}`, depth: remaining, limit: 30_000,
    successors: pose => fieldSuccessors(scene, pose, memory, inputs),
    isComposition: (_, after) => after.actor === scene.exit,
  });
  if (!route || !memory.reflectedBodyRef && !route.some((step, index) => step.action === pulse && step.after.bodies.some(cell =>
    !(index ? route[index - 1]!.after : start).bodies.includes(cell)))) return;
  const seenFloor = [...new Set([...memory.seenFloor ?? [], ...[...scene.floor].filter(cell => !scene.supports.has(cell))])];
  return { memory: { ...memory, seenFloor }, start, steps: route.slice(0, maximumCommittedActions), target: scene.exit, routeGates: scene.gates,
    label: 'Preserve the movable resource while routing through reflected positions',
    marks: scene.marks, evidence, observe: false, reflectiveRoute: true };
}

function chartForBridge(scene: Scene, rows: NativeRows, memory: FieldCarryMemory): BridgeChart {
  const { floor, wall, radius } = memory.profile;
  const hazards = [...new Set(Object.keys(memory.mobile ?? {}).flatMap(shape => motifCells(scene, rows, memory.profile, shape)))];
  return {
    pose: { actor: scene.actor, bodies: scene.bodies, supports: [...scene.supports], hazards },
    floor: new Set([...scene.floor, ...hazards].filter(cell => !scene.supports.has(cell)
      && !scene.gates.some(gate => gate.at === cell && gate.closed))),
    water: new Set([...scene.cells].filter(([cell, pixels]) => scene.supports.has(cell)
      || pixels[4] !== floor && pixels[4] !== wall && pixels.every(value => value === pixels[4])).map(([cell]) => cell)),
    marks: Object.keys(scene.marks),
    groups: [...new Map(scene.gates.map(gate => [gate.marks.join(';'), gate.marks])).values()],
    held: new Set(scene.gates.filter(gate => gate.closed && scene.marks[gate.at]).map(gate => gate.at)),
    exit: scene.exit, radius: radius * pitch, pitch,
  };
}

function linkedSubject(pose: BridgePose): Pose {
  return { actor: pose.actor, bodies: [...pose.bodies, ...pose.hazards] };
}

function linkedProjection(scene: Scene, chart: BridgeChart, memory: FieldCarryMemory) {
  const floorsByOpenGates = new Map<string, Set<Cell>>();
  return (pose: BridgePose, action: NativeCommand, canSpend: boolean): BridgePose | undefined => {
    const subject = linkedSubject(pose);
    const open = scene.gates.filter(gate => gateAllows(gate, subject));
    const gateKey = open.map(gate => gate.at).join(';');
    let floor = floorsByOpenGates.get(gateKey);
    if (!floor) {
      floor = new Set([...chart.floor].filter(cell => !scene.gates.some(gate => gate.at === cell)));
      open.forEach(gate => floor!.add(gate.at));
      floorsByOpenGates.set(gateKey, floor);
    }
    const direction = memory.controls[action.action_ref];
    let after: BridgePose | undefined;
    if (direction) {
      after = projectBridge({ ...chart, floor }, pose, direction.delta, { weights: canSpend, hazards: true });
    } else if (action.action_ref === memory.mirror?.action) {
      const landing = projectReflection({ ...scene, floor: new Set([...floor, ...pose.supports]) }, subject, memory.profile.wall, chart.water);
      if (landing) {
        const hazards = landing.bodies.slice(pose.bodies.length);
        if (hazards.some(cell => adjacent(landing.actor, cell))) return;
        after = { actor: landing.actor, bodies: landing.bodies.slice(0, pose.bodies.length), hazards, supports: pose.supports };
      }
    }
    if (!after) return;
    const projected = linkedSubject(after);
    if ([after.actor, ...projected.bodies].some(cell => !gateOpen(scene, projected, cell))) return;
    return after;
  };
}

function linkedControls(scene: Scene) {
  return [...new Map(scene.gates.filter(gate => gate.opensWhenCovered).map(gate => [gate.marks.join(';'), gate.marks])).values()];
}

function assessLinkedResourceLoss(consumption: FieldResourceConsumption, memory: FieldCarryMemory, rows: NativeRows,
  available: readonly string[], marks?: Marks): FieldResourceLoss | undefined {
  if (!memory.mirror || !memory.support || consumption.body !== memory.body
    || available.some(action => !memory.controls[action] && action !== memory.mirror?.action)) return;
  const scene = picture(rows, memory, { ...consumption.marks, ...marks });
  if (!scene?.mirrors.length || consumption.previousCount <= scene.bodies.length) return;
  const positive = scene.gates.filter(gate => gate.opensWhenCovered);
  const openedByActor = positive.filter(gate => !gate.closed && gate.marks.includes(scene.actor));
  if (!openedByActor.length) return;
  const current = chartForBridge(scene, rows, memory);
  const occupants = [...current.pose.bodies, ...current.pose.hazards];
  if (scene.other.size !== current.pose.hazards.length || occupants.some(cell => !positive.some(gate => gate.marks.includes(cell)))) return;
  const inputs = available.map(action_ref => ({ action_ref, data: {} }));
  const chart = { ...current, pose: { ...current.pose, bodies: [], hazards: [] },
    floor: new Set([...current.floor, ...scene.gates.map(gate => gate.at)]) };
  const reaches = (gates: Gate[]) => {
    if (!soloExitRoute({ ...scene, floor: chart.floor, gates }, memory, inputs, true)) return 'blocked';
    let limited = false;
    const projectAction = linkedProjection({ ...scene, gates }, chart, memory);
    const path = findCompositionFrontier<BridgePose, NativeCommand>({
      start: chart.pose, key: pose => `${pose.actor}|${[...pose.supports].sort().join(';')}`,
      depth: 22_000, limit: 22_000, onLimit: () => { limited = true; },
      successors: pose => inputs.flatMap(action => {
        const after = projectAction(pose, action, false);
        return after ? [{ action, after }] : [];
      }),
      isComposition: (_, pose) => pose.actor === chart.exit,
    });
    return path ? 'reachable' : limited ? 'unknown' : 'blocked';
  };
  // Keep all other gates open when checking whether a single requirement is unavoidable.
  // Free routes over the retained movable supports remain available during both checks.
  if (reaches([]) !== 'reachable' || reaches(openedByActor) !== 'blocked') return;
  const dependent = [...new Map(positive.map(gate => [gate.marks.join(';'), gate.marks])).values()].filter(group =>
    reaches(positive.filter(gate => gate.marks.join(';') === group.join(';'))) === 'blocked');
  if (!dependent.some(group => group.includes(scene.actor))
    || occupants.some(cell => !dependent.some(group => group.includes(cell)))) return;
  const dependencies = [...new Set(dependent.flat())].sort();
  return { marks: scene.marks, dependencies, required: 1, available: 0, key: JSON.stringify(dependencies) };
}

function planLinkedField(scene: Scene, rows: NativeRows, memory: FieldCarryMemory, inputs: readonly NativeCommand[],
  evidence: string[], remaining: number, tested: readonly string[]): FieldCarryPlan | undefined {
  if (!scene.mirrors.length || !memory.mirror || !memory.support) return;
  const chart = chartForBridge(scene, rows, memory);
  const controls = linkedControls(scene);
  if (!chart.pose.hazards.length || !controls.length) return;
  const projectAction = linkedProjection(scene, chart, memory);
  const route = findLinkedRoute(chart, controls,
    (pose, canSpend) => inputs.flatMap(action => {
      const after = projectAction(pose, action, canSpend);
      return after ? [{ action, after }] : [];
    }), remaining, tested);
  if (!route) return;
  const steps = route.path.slice(0, maximumCommittedActions);
  const key = route.placement ? 'hold_access:' + route.placement.join(';') : 'follow_bound_passage';
  return { memory, steps, start: chart.pose, target: route.target, marks: scene.marks, evidence, observe: false,
    label: route.placement ? 'Keep a movable object on the required access control'
      : 'Use the verified reflection and crossing to reach the next area',
    bridge: { key, linked: true, canSpend: route.canSpend, commands: route.path.length,
      ...(route.placement ? { controls: route.placement } : {}),
      ...(route.placement && steps.length === route.path.length ? { probeAt: steps.length - 1 } : {}) } };
}

function planBridge(scene: Scene, rows: NativeRows, memory: FieldCarryMemory, moves: { action: NativeCommand; delta: NativePoint }[],
  evidence: string[], remaining: number, tested: readonly string[]): FieldCarryPlan | undefined {
  if (!memory.support || scene.mirrors.length || moves.length < 4) return;
  const chart = chartForBridge(scene, rows, memory);
  if (!chart.water.size || !chart.marks.length) return;
  const route = findBridgeRoute(chart, moves, remaining, tested);
  if (!route) return;
  const steps = route.steps.slice(0, maximumCommittedActions);
  return { memory, steps, start: chart.pose, target: route.steps.at(-1)!.after.actor,
    label: route.probe ? 'Test the reachable controls for a new crossing'
      : 'Move the floating support into place and cross on it',
    marks: scene.marks, evidence, observe: false, bridge: { key: route.key, commands: route.steps.length,
      ...(route.controls ? { controls: route.controls } : {}),
      ...(route.probe && steps.length === route.steps.length ? { probeAt: steps.length - 1 } : {}) } };
}

function sameBridgePose(actual: BridgePose | undefined, expected: Pose | BridgePose) {
  const sameSet = (a: Cell[], b: Cell[]) => a.length === b.length && a.every(cell => b.includes(cell));
  return !!actual && 'supports' in expected && samePose(actual, expected)
    && sameSet(actual.supports, expected.supports) && sameSet(actual.hazards, expected.hazards);
}

// Project mark and effect separately. The rim alone cannot merge two
// controls whose accents differ. Neither common ink nor one joint reading
// settles the result of releasing the control.
function fieldDependencies(scene: Scene, source: string) {
  return scene.gates.flatMap((gate) => {
    const pixels = scene.cells.get(gate.at);
    if (!pixels) return [];
    const rim = pixels[0];
    const accent = axes
      .map((i) => pixels[i])
      .find((c) => c !== undefined && axes.filter((i) => pixels[i] === c).length >= 3);
    return gate.marks.flatMap((site) => {
      const mark = scene.marks[site];
      if (!mark || mark[1] === undefined || mark[4] === undefined || rim === undefined) return [];
      const cue = mark[4] === mark[1] ? rim : accent;
      if (cue === undefined) return [];
      const dependency = dependencyQuestion(
        source,
        { site, mark: [mark[1], mark[4]].join('/') },
        { site: gate.at, mark: [rim, cue].join('/') },
      );
      return dependency ? [{ site, gate, dependency }] : [];
    });
  });
}

// This optimistic access graph includes every visible walk and potential
// reflection. It deliberately leaves other gates and movable pieces free.
function fieldAccess(scene: Scene, source: string, wall: number): AccessModel {
  const links = new Map<string, string[]>();
  for (const p of scene.floor)
    links.set(
      p,
      arms.map((d) => shift(p, d)).filter((s) => scene.floor.has(s)),
    );
  const clear = (p: Cell) => {
    const pixels = scene.cells.get(p);
    return links.has(p) || (!!pixels && pixels[0] !== wall && pixels.every((c) => c === pixels[0]));
  };
  for (const mirror of scene.mirrors)
    for (const [i, d] of mirror.arms.entries()) {
      for (let r = 1; r <= scene.cells.size; r++) {
        const from = shift(mirror.at, d, r * pitch),
          to = shift(mirror.at, mirror.arms[1 - i]!, r * pitch);
        if (!clear(from) || !clear(to)) break;
        if (links.has(to)) links.get(from)?.push(to);
      }
    }
  return { source, goal: scene.exit, links };
}

// A count change alone cannot identify a precursor. Require one
// disappearance, all peers rebound, and one distinct product in the
// measured direction on a different substrate.
export function measureFieldConversion(
  plan: FieldCarryPlan,
  rows: NativeRows,
  next: NativeRows,
  before: NativeObservation,
  after: NativeObservation,
) {
  const q = plan.inventory;
  if (
    !plan.observe ||
    !q ||
    plan.steps.length !== 1 ||
    before.level_epoch !== after.level_epoch ||
    before.state !== after.state ||
    before.levels_completed !== after.levels_completed
  )
    return;
  const memory = plan.memory;
  const first = picture(rows, memory, plan.marks);
  if (!first?.body || first.other.size || first.supports.size) return;
  const last = picture(next, { ...memory, body: first.body }, first.marks);
  if (
    !last ||
    first.bodies.length !== last.bodies.length + 1 ||
    last.bodies.some((c) => !first.bodies.includes(c)) ||
    last.supports.size + last.other.size !== 1
  )
    return;
  const created = newSupport(first, last, memory);
  if (!created || created.support === first.body || (memory.support && created.support !== memory.support))
    return;
  const unit = first.bodies.find((k) => !last.bodies.includes(k))!;
  const delta = arms.find((d) => shift(first.actor, d) === last.actor);
  if (
    !delta ||
    shift(unit, delta) !== created.supportAt ||
    point(unit).some((p, i) => Math.abs(p - point(first.actor)[i]!) > memory.profile.radius * pitch)
  )
    return;
  const action = plan.steps[0]!.action.action_ref;
  const fact = conversion(
    {
      before: before.observation_ref,
      after: after.observation_ref,
      priorImage: before.frame_hash,
      returnedImage: after.frame_hash,
      kind: first.body,
      product: created.support,
      action,
      initial: first.bodies.length,
      remaining: last.bodies.length,
    },
    q,
  );
  if (!fact) return;
  return { fact, delta, at: created.supportAt, first };
}

export function fieldReserveReview(
  plan: FieldCarryPlan,
  rows: NativeRows,
  next: NativeRows,
  before: NativeObservation,
  after: NativeObservation,
  undo: boolean,
  budget: number,
) {
  const observed = measureFieldConversion(plan, rows, next, before, after);
  if (!observed) return;
  const { first, at, fact } = observed;
  const terrain = first.cells.get(at);
  if (!terrain || !terrain.every((c) => c === terrain[0])) return;
  const memory = { ...plan.memory, body: fact.change.kind, support: fact.change.product, supportAt: at };
  const now = picture(next, memory, first.marks);
  if (!now || now.other.size || now.supports.size !== 1 || !now.supports.has(at)) return;
  const source = after.observation_ref,
    wall = memory.profile.wall;
  const model = fieldAccess(now, source, wall);
  const eligible = fieldDependencies(now, source).filter(
    (d) =>
      d.gate.closed &&
      d.gate.opensWhenCovered &&
      d.gate.marks.length === 1 &&
      !d.gate.occupied.length &&
      accessRisk(model, now.actor, d.gate.at) === 'unreachable',
  );
  if (!eligible.length) return;
  // Permit the product at every other visible site of the same
  // substrate. Removing the real one prevents counting it twice.
  const base = new Set(now.floor);
  base.delete(at);
  const candidates = [...now.cells].flatMap(([site, tile]) => {
    if (site === at || base.has(site) || !tile.every((c) => c === terrain[0])) return [];
    const floor = new Set(base);
    floor.add(site);
    return [{ site, model: fieldAccess({ ...now, floor }, source, wall) }];
  });
  for (const { gate, site: control, dependency } of eligible) {
    const alternatives = candidates.flatMap(({ site, model }) => {
      const access = accessRisk(model, now.actor, gate.at);
      return access === 'unreachable' ? [] : [{ site, access, withinOne: adjacent(site, at) } as const];
    });
    const result = protectReserve(fact, { control, effect: gate.at, dependency, alternatives }, undo, budget);
    if (result) return result;
  }
}

function weighFieldAccess(
  scene: Scene,
  memory: FieldCarryMemory,
  source: string,
  dependencies: ReturnType<typeof fieldDependencies>,
) {
  let model: AccessModel | undefined;
  const held = dependencies.filter((d) => scene.bodies.includes(d.site) && !d.gate.closed);
  const blocked: NonNullable<ReturnType<typeof considerLoss>>[] = [];
  const avoid = (before: Pose, after: Pose, path: () => string[]) => {
    for (const { gate, site, dependency } of held) {
      if (!before.bodies.includes(site) || after.bodies.includes(site) || after.actor === site) continue;
      const steps = path();
      const key = releasedCondition(Object.keys(scene.marks), site, gate.at, steps.at(-1)!, before, after);
      const prior = key ? memory.releases?.[key] : undefined;
      const decision = considerLoss(
        {
          source,
          dependency,
          control: site,
          effect: gate.at,
          held: gate.occupied.includes(site),
          live: !gate.closed,
          steps,
          from: before.actor,
          after: after.actor,
          ...(prior && prior.active !== null
            ? { observed: { source: prior.source, before: prior.before, active: prior.active } }
            : {}),
        },
        (model ??= fieldAccess(scene, source, memory.profile.wall)),
      );
      if (decision?.preserve) {
        blocked.push(decision);
        return true;
      }
    }
    return false;
  };
  function witnesses(steps: Step[]) {
    const shared = (c: (typeof blocked)[number]) => {
      let n = 0;
      while (n < steps.length && c.steps[n] === steps[n]!.action.action_ref) n++;
      return n;
    };
    const best = new Map<string, (typeof blocked)[number]>();
    for (const item of blocked) {
      const key = JSON.stringify([item.control, item.effect]);
      const previous = best.get(key);
      if (!previous || shared(item) > shared(previous)) best.set(key, item);
    }
    return [...best.values()];
  }
  return { avoid, witnesses };
}

export function planFieldCarry(memory: FieldCarryMemory | undefined, rows: NativeRows, inputs: readonly NativeCommand[],
  ref: string, remaining: number, knownMarks?: Marks, testedCompositions: readonly string[] = [],
  compositionOnly = false): FieldCarryPlan | undefined {
  const role = subject(rows, memory?.profile);
  if (!role || inputs.length < 4 || inputs.length > 5) return;
  const model = memory ?? { profile: role.profile, controls: {}, tried: [] };
  const scene = picture(rows, model, knownMarks);
  if (!scene) return;
  const start = { actor: scene.actor, bodies: scene.bodies };
  const evidence = [...new Set([ref, ...Object.values(model.controls).map(move => move.ref),
    ...[model.witness, model.supportRef, model.mirror?.ref, model.contactRef, model.reflectedBodyRef].filter((value): value is string => !!value),
    ...Object.values(model.mobile ?? {}), ...(model.acquired ? [...model.acquired.refs, model.acquired.restored] : [])])];
  const moves = inputs.flatMap(action => model.controls[action.action_ref] ? [{ action, delta: model.controls[action.action_ref]!.delta }] : []);
  if (compositionOnly) return planObjectComposition(scene, rows, model, moves, evidence, remaining, testedCompositions);
  const bridge = planBridge(scene, rows, model, moves, evidence, remaining, testedCompositions);
  if (bridge) return bridge;
  const preserving = planPreservingReflection(scene, model, inputs, evidence, remaining);
  if (preserving) return preserving;
  const linked = planLinkedField(scene, rows, model, inputs, evidence, remaining, testedCompositions);
  if (linked) return linked;
  const dependencies = fieldDependencies(scene, ref);
  const missingWeight = dependencies.find(d => d.gate.opensWhenCovered && !start.bodies.includes(d.site))?.site;
  const access = weighFieldAccess(scene, model, ref, dependencies);
  const unset = Object.keys(scene.marks).find(mark => mark !== start.actor && !start.bodies.includes(mark) && !scene.gates.some(gate => gate.marks.includes(mark)));
  const unmapped = inputs.filter(action => !model.controls[action.action_ref]);
  const pulse = model.mirror ? inputs.find(action => action.action_ref === model.mirror!.action)
    : moves.length === 4 && unmapped.length === 1 ? unmapped[0] : undefined;
  const exitSide = pulse && scene.mirrors.length ? exitRegion(scene) : undefined;
  const usefulReflection = (pose: Pose) => {
    if (!exitSide || exitSide.has(pose.actor)) return;
    const destination = mirrorLanding(scene, pose, model.profile.wall);
    if (destination && exitSide.has(destination)) return destination;
  };
  const visibleLanding = scene.preview.size === 1 ? [...scene.preview][0] : undefined;
  if (!missingWeight && !unset && model.witness && pulse && visibleLanding && usefulReflection(start) === visibleLanding) {
    return { memory: model, steps: [{ action: pulse, after: { ...start, actor: visibleLanding } }], start, target: visibleLanding,
      label: 'Use the visible reflected landing', marks: scene.marks, evidence, observe: false,
      ...(!model.mirror ? { reflectionTrial: true } : {}) };
  }
  if ((model.body || model.contactRef) && (missingWeight && start.bodies.length || unset || scene.other.size === 0)) {
    const target = missingWeight ?? unset ?? scene.exit;
    const held = start.bodies.filter(cell => !!scene.marks[cell]);
    const canCalibrateAt = (actor: Cell) => held.every(cell => point(cell).some((v, i) =>
      Math.abs(v - point(actor)[i]!) > model.profile.radius * pitch));
    const calibration = !missingWeight && moves.length < 4 && !canCalibrateAt(start.actor);
    type Node = { pose: Pose; prior?: Node; action?: NativeCommand; depth: number; touched: boolean };
    const key = (pose: Pose) => `${pose.actor}|${[...pose.bodies].sort().join(';')}`;
    const initial: Node = { pose: start, depth: 0, touched: false };
    const queue: Node[][] = [[], [initial]], heads = [0, 0], seen = new Set([key(start)]);
    for (let i = 0; i < 18_000; i++) {
      const bucket = heads[0]! < queue[0]!.length ? 0 : 1;
      const node = queue[bucket]![heads[bucket]!]!;
      if (!node) break;
      heads[bucket] = heads[bucket]! + 1;
      const reflected = !missingWeight && !unset && usefulReflection(node.pose);
      const away = calibration && canCalibrateAt(node.pose.actor);
      if (node.depth && (away || (missingWeight ? node.pose.bodies.includes(target)
        : unset ? node.pose.actor === target : node.pose.actor === target || reflected))) {
        const path: Step[] = [];
        for (let current: Node | undefined = node; current?.action; current = current.prior) path.push({ action: current.action, after: current.pose });
        const purpose = missingWeight ? 'hold_control' : away ? 'leave_range' : unset ? 'test_control'
          : reflected ? 'reach_reflection' : 'reach_exit';
        const placement =
          missingWeight && path.length <= maximumCommittedActions
            ? dependencies.find((d) => d.site === missingWeight && d.gate.opensWhenCovered)?.dependency
            : undefined;
        path.reverse();
        const protectedAccess = access.witnesses(path);
        const control =
          placement || protectedAccess.length
            ? { at: ref, ...(placement ? { placement } : {}), protected: protectedAccess }
            : undefined;
        if (control)
          for (const { observed } of control.protected)
            if (observed)
              for (const ref of [observed.before, observed.source]) if (!evidence.includes(ref)) evidence.push(ref);
        return { memory: model, steps: path.slice(0, maximumCommittedActions), start, ...(control ? { control } : {}),
          target: away || reflected && !missingWeight && !unset ? node.pose.actor : target,
          label: missingWeight ? 'Carry the nearby weight to the visible control'
            : away ? 'Leave the placed weight undisturbed while measuring another direction'
            : unset ? 'Reach the visible control and measure its effect' : 'Use the learned local carry to clear access to the exit',
          marks: scene.marks, evidence, observe: false, localRoute: { purpose, commands: path.length },
          ...(unset && !missingWeight && !away && path.length <= maximumCommittedActions ? { testControl: true } : {}) };
      }
      if (node.depth >= remaining) continue;
      for (const { action, delta } of moves) {
        const next = project(scene, node.pose, model, delta);
        if (!next || seen.has(key(next))) continue;
        if (unset && !missingWeight && next.bodies.some((cell, index) => cell !== node.pose.bodies[index])) continue;
        if (
          !missingWeight &&
          access.avoid(node.pose, next, () => {
            const route = [action.action_ref];
            for (let c: Node | undefined = node; c?.action; c = c.prior) route.push(c.action.action_ref);
            return route.reverse();
          })
        )
          continue;
        const touched = node.touched || next.bodies.some((cell, index) => cell !== node.pose.bodies[index]);
        seen.add(key(next));
        queue[touched ? 0 : 1]!.push({ pose: next, prior: node, action, depth: node.depth + 1, touched });
      }
    }
  }
  const fresh = inputs.find(action => !model.tried.includes(action.action_ref));
  if (!fresh || moves.length >= 4) return;
  if (!scene.bodies.length) {
    const peers = withMotifs(scene, rows, model.profile, movableMotifs(scene, model)).bodies;
    if (peers.length + Number(Object.keys(scene.marks).length > 0) < 2
      || peers.some(cell => arms.some(delta => adjacent(shift(scene.actor, delta), cell)))) return;
  }
  const inventory = scene.body && countBefore(ref, scene.body, scene.bodies.length, fresh.action_ref);
  return { memory: model, steps: [{ action: fresh, after: start }], start, target: start.actor, ...(inventory ? { inventory } : {}),
    label: 'Measure a directional response from the visible moving field', marks: scene.marks, evidence, observe: true };
}

function samePose(scene: Pose | undefined, expected: Pose) {
  return !!scene && scene.actor === expected.actor && scene.bodies.length === expected.bodies.length
    && scene.bodies.every(cell => expected.bodies.includes(cell));
}

function liveConditions(plan: FieldCarryPlan, scene: Scene, index: number) {
  for (const item of plan.control?.protected ?? []) {
    // Once the actual plan gives up a holder after its final use,
    // its continuing presence is no longer an assumption.
    const pose = index === 0 ? plan.start : plan.steps[index - 1]!.after;
    if (!pose.bodies.includes(item.control)) continue;
    if (!scene.bodies.includes(item.control)) return false;
    if (scene.actor === item.effect) continue;
    const signal = scene.gates.find((g) => g.at === item.effect);
    if (!signal || signal.closed || !signal.marks.includes(item.control)) return false;
  }
  return true;
}

// Only the actual placement tests C08. A guarded alternative remains
// a preparation. There is no observed release when an order avoided it.
export function fieldControlPhases(family: string, at: string, plan: FieldCarryPlan) {
  const study = plan.control;
  if (!study || study.at !== at || !plan.evidence.includes(at)) return;
  const commands = plan.steps.map((s) => s.action);
  const placement = study.placement;
  if (placement) {
    if (
      placement.id !== 'C08' ||
      placement.source !== at ||
      placement.probe[1] !== plan.target ||
      plan.start.bodies.includes(plan.target) ||
      !plan.steps.at(-1)?.after.bodies.includes(plan.target)
    )
      return;
    return phasePlan(
      family,
      at,
      at,
      plan.evidence,
      commands,
      commands.map((_, i) => ({
        phase: i + 1 === commands.length ? 'intervention' : 'preparation',
        question: 'place/' + plan.target,
        rules: ['C08'],
      })),
    );
  }
  const item = study.protected.find(
    (q) =>
      q.source === at &&
      q.preserve &&
      q.steps.some((cmd, i) => commands[i] && commands[i]!.action_ref !== cmd),
  );
  if (!item) return;
  const branch = item.steps.findIndex((cmd, i) => commands[i] && commands[i]!.action_ref !== cmd);
  return phasePlan(
    family,
    at,
    at,
    plan.evidence,
    commands,
    commands.map((_, i) =>
      i > branch
        ? null
        : {
            phase: 'preparation',
            question: 'preserve/' + item.effect,
            rules: item.contrast ? ['C08', 'C25', 'C13'] : ['C08', 'C25'],
          },
    ),
  );
}

export function admitFieldCarry(plan: FieldCarryPlan, index: number, rows: NativeRows): boolean {
  const visible = picture(rows, plan.memory, plan.marks);
  const scene = visible && plan.composition ? withMotifs(visible, rows, plan.memory.profile, plan.composition.signatures) : visible;
  const before = index === 0 ? plan.start : plan.steps[index - 1]!.after;
  if (!scene || !samePose(scene, before) || !liveConditions(plan, scene, index)) return false;
  if (plan.observe) return true;
  const next = plan.steps[index]!, direction = plan.memory.controls[next.action.action_ref];
  if (plan.bridge) {
    const chart = chartForBridge(scene, rows, plan.memory);
    if (plan.bridge.linked) {
      const projected = linkedProjection(scene, chart, plan.memory)(chart.pose, next.action, plan.bridge.canSpend ?? false);
      return sameBridgePose(chart.pose, before) && sameBridgePose(projected, next.after)
        && (!!direction || next.after.actor === before.actor || scene.preview.has(next.after.actor));
    }
    return !!direction && sameBridgePose(chart.pose, before) && sameBridgePose(projectBridge(chart, chart.pose, direction.delta), next.after);
  }
  const projectedScene = plan.gateProbe ? onStableGround(scene) : scene;
  if (direction) return samePose(project(projectedScene, before, plan.memory, direction.delta), next.after)
    && (!plan.reflectiveRoute || [next.after.actor, ...next.after.bodies].every(cell => gateOpen(scene, next.after, cell)));
  if (plan.reflectiveRoute && next.action.action_ref === plan.memory.mirror?.action) {
    return samePose(projectReflection(projectedScene, before, plan.memory.profile.wall), next.after)
      && (next.after.actor === before.actor || scene.preview.has(next.after.actor));
  }
  return scene.preview.size === 1 && scene.preview.has(next.after.actor)
    && mirrorLanding(scene, before, plan.memory.profile.wall) === next.after.actor;
}

export function checkFieldCarryReturn(plan: FieldCarryPlan, index: number, before: NativeRows, after: NativeRows): boolean {
  if (plan.testControl && index === plan.steps.length - 1) return isControlReturn(plan, before, after, index);
  const scene = picture(after, plan.memory, plan.marks), expected = plan.steps[index]!.after;
  if (plan.bridge) {
    if (!scene) return false;
    if (plan.bridge.probeAt === index) {
      const prior = picture(before, plan.memory, plan.marks);
      return !!prior && (!!newSupport(prior, scene, plan.memory) || scene.gates.some(gate => {
        const old = prior.gates.find(candidate => candidate.at === gate.at);
        return !!old && old.closed !== gate.closed;
      }));
    }
    return sameBridgePose(chartForBridge(scene, after, plan.memory).pose, expected);
  }
  if (scene && plan.routeGates?.some(gate => {
    const actual = scene.gates.find(candidate => candidate.at === gate.at);
    return actual ? actual.closed === gateAllows(gate, expected)
      : expected.actor !== gate.at && !expected.bodies.includes(gate.at);
  })) return false;
  if (!scene || !plan.composition) return samePose(scene, expected);
  const visible = withMotifs(scene, after, plan.memory.profile, plan.composition.signatures);
  if (plan.composition.at === index && plan.composition.opens?.some(cell => !scene.gates.some(gate => gate.at === cell && !gate.closed))) return false;
  if (samePose(visible, expected)) return true;
  if (plan.composition.at !== index || plan.composition.target[0] === plan.composition.target[1]) return false;
  const pair = plan.composition.target;
  return samePose(visible, { ...expected, bodies: expected.bodies.filter(cell => !pair.includes(cell)) });
}

export function observeFieldCarryCompletion(plan: Pick<FieldCarryPlan, 'memory' | 'marks' | 'steps'>, index: number, before: NativeRows, frames: readonly NativeRows[]) {
  const scene = picture(before, plan.memory, plan.marks);
  const expected = plan.steps[index]?.after.actor;
  if (!scene || scene.actor === scene.exit || expected !== scene.exit) return undefined;
  const bounds = encloseReturnRegions(fieldBox(scene.actor), [fieldBox(scene.exit)]);
  const boundary = firstSceneChange(before, frames);
  const proof = observedCompletionFrame(boundary < 0 ? frames : frames.slice(0, boundary), bounds,
    frame => subject(frame, plan.memory.profile)?.actor === scene.exit);
  return proof ? { resolutionCompletion: proof, reviewEvidence: 'The winning animation shows the controlled piece reach the identified exit square.' }
    : undefined;
}

function fieldBox(cell: Cell): NativeBox {
  const [x, y] = point(cell);
  return [x, y, x + pitch - 1, y + pitch - 1];
}

function outlineBox(cell: Cell, profile: Profile, rows: NativeRows): NativeBox {
  const [left, top, right, bottom] = fieldBox(cell), margin = profile.radius * pitch;
  return [Math.max(0, left - margin), Math.max(0, top - margin),
    Math.min(rows[0]!.length - 1, right + margin), Math.min(rows.length - 1, bottom + margin)];
}

function squareName(cell: Cell, profile: Profile) {
  const [x, y] = point(cell);
  return `row ${(y - profile.phase[1]) / pitch + 1}, column ${(x - profile.phase[0]) / pitch + 1}`;
}

function fieldControlName(cells: readonly Cell[], profile: Profile) {
  const sites = cells.map(cell => squareName(cell, profile)).join(' and ');
  return `${cells.length === 1 ? 'the control' : 'the linked controls'} at ${sites}`;
}

function fieldStep(plan: FieldCarryPlan, index: number) {
  const before: Pose | BridgePose = plan.steps[index - 1]?.after ?? plan.start;
  const step = plan.steps[index]!, after = step.after;
  const placed = after.bodies.filter(cell => !before.bodies.includes(cell));
  const vacated = before.bodies.filter(cell => !after.bodies.includes(cell));
  const previousSupports: Cell[] = 'supports' in before && Array.isArray(before.supports) ? before.supports : [];
  const supports: Cell[] = 'supports' in after && Array.isArray(after.supports) ? after.supports : [];
  const movedSupport = supports.some(cell => !previousSupports.includes(cell));
  const addedSupport = supports.length > previousSupports.length;
  const onSupport = supports.includes(after.actor);
  const supportAt = supports.find(cell => !previousSupports.includes(cell));
  return { before, step, after, placed, vacated, supportAt, movedSupport, addedSupport, onSupport };
}

const heldFieldMarks = (marks: Marks, pose: Pose) => Object.keys(marks)
  .filter(mark => mark === pose.actor || pose.bodies.includes(mark));
const fieldMarkSites = (marks: readonly Cell[], profile: Profile) =>
  new Intl.ListFormat('en').format(marks.map(mark => squareName(mark, profile)));

export function observeFieldCarryAnimation(plan: FieldCarryPlan, index: number, first: NativeRows, second: NativeRows,
  frames: readonly NativeRows[]) {
  const { before, after, supportAt } = fieldStep(plan, index);
  const testedControl = plan.bridge?.probeAt === index || plan.testControl && index === plan.steps.length - 1;
  const testedComposition = plan.composition?.at === index;
  const measured = testedControl || testedComposition ? picture(second, plan.memory, plan.marks) : undefined;
  const actual = testedControl || testedComposition ? measured : after;
  if (!actual) return undefined;
  const focus = [{ label: 'Outline at return', box: outlineBox(actual.actor, plan.memory.profile, second) }];
  if (before.actor !== actual.actor) focus.push({ label: 'Outlined piece before the command', box: fieldBox(before.actor) });
  for (const cell of actual.bodies.filter(body => !before.bodies.includes(body))) {
    focus.push({ label: 'Movable piece at return', box: fieldBox(cell) });
  }
  for (const cell of before.bodies.filter(body => !actual.bodies.includes(body))) {
    focus.push({ label: 'Previous position of a movable piece', box: fieldBox(cell) });
  }
  const holds = heldFieldMarks(plan.marks, actual);
  for (const mark of new Set([...heldFieldMarks(plan.marks, before), ...holds])) {
    focus.push({ label: holds.includes(mark) ? 'Occupied marked control' : 'Released marked control', box: fieldBox(mark) });
  }
  if (supportAt) focus.push({ label: 'Crossing support at return', box: fieldBox(supportAt) });
  if (testedControl && measured) {
    const initial = picture(first, plan.memory, plan.marks);
    if (initial) {
      const support = newSupport(initial, measured, plan.memory);
      if (support) focus.push({ label: 'New crossing support', box: fieldBox(support.supportAt) });
      for (const gate of measured.gates) {
        if (initial.gates.some(before => before.at === gate.at && before.closed !== gate.closed)) {
          focus.push({ label: gate.closed ? 'Barrier closed' : 'Barrier opened', box: fieldBox(gate.at) });
        }
      }
    }
  }
  if (testedComposition && plan.composition) {
    for (const cell of plan.composition.target) focus.push({ label: 'Tested contact site', box: fieldBox(cell) });
    for (const cell of plan.composition.opens ?? []) focus.push({ label: 'Linked barrier opened', box: fieldBox(cell) });
  }
  return observedTrackedRegions(frames, second, focus);
}

function explainFieldCarryStep(plan: FieldCarryPlan, index: number, exit: Cell | undefined, gates?: Gate[]) {
  const { before, step, after, placed, movedSupport, addedSupport, onSupport, supportAt } = fieldStep(plan, index);
  const choice = fieldCarryStepChoice(plan, index, { placed, movedSupport: !!movedSupport, addedSupport: !!addedSupport, onSupport: !!onSupport, supportAt }, exit, pitch, gates);
  const evidence = plan.evidence, where = squareName(after.actor, plan.memory.profile);
  if (plan.observe) return {
    choice, purpose: 'Measure the effect of an untested input',
    why: 'This input has no measured direction for the piece with the visible outline. The outline gives SIC a reference for tracking what the command moves.',
    expected: 'Compare the position of the outlined piece and the nearby movable pieces with the position before the command.', evidence,
  };
  if (before.actor !== exit && after.actor === exit) return {
    choice, purpose: 'Reach the identified exit',
    why: plan.bridge
      ? 'The measured crossing makes the exit reachable from the outlined piece’s current position.'
      : 'The projected arrangement leaves the identified exit reachable by this measured movement.',
    expected: `Check that the outlined piece reaches the exit at ${where} and that the game records completion.`, evidence,
  };

  const localReasons = {
    hold_control: 'The passage depends on a marked control that still needs a movable piece to hold it.',
    leave_range: 'SIC needs to measure another direction. Moving the outline out of reach of the weight keeps the control held during that test.',
    test_control: 'The marked control is reachable. SIC can approach it while leaving the other pieces in place and measure what access changes.',
    reach_reflection: 'This route reaches a position from which the observed paired landing connects to the exit area.',
    reach_exit: 'The measured local movements give the outlined piece a route to the exit.',
  };
  let why = plan.localRoute ? localReasons[plan.localRoute.purpose] : 'The observed piece positions support continuing the projected route.';
  if (plan.localRoute?.purpose === 'reach_exit') {
    const previouslyHeld = heldFieldMarks(plan.marks, before);
    const held = heldFieldMarks(plan.marks, after).filter(mark => previouslyHeld.includes(mark));
    if (held.length) why += ` This step keeps the ${held.length === 1 ? 'mark' : 'marks'} at ${fieldMarkSites(held, plan.memory.profile)} occupied.`;
  }
  let purpose = plan.label;
  let check = `Check that the outlined piece reaches ${where} and the movable pieces keep their positions.`;
  if (placed.length === 1) check = `Check the outlined piece at ${where} and the moved piece at ${squareName(placed[0]!, plan.memory.profile)}.`;
  else if (placed.length) check = `Check the new positions of the movable pieces and the outlined piece at ${where}.`;
  const pairedLanding = plan.reflectionTrial || step.action.action_ref === plan.memory.mirror?.action;
  const control = plan.bridge?.controls?.length ? fieldControlName(plan.bridge.controls, plan.memory.profile) : undefined;
  if (plan.gateProbe) {
    why = 'The previous holder of the control is no longer available. This route tests whether the controlled piece can hold the control itself.';
    check = 'Check the controlled piece’s position and whether the passage responds to the occupied mark.';
  } else if (plan.bridge?.probeAt === index || plan.testControl && index === plan.steps.length - 1) {
    why = control ? `The projected occupation of ${control} lets SIC test whether it creates a crossing support or changes a barrier.`
      : 'The control is reachable, and its visible return can establish whether it provides a new crossing or changes access.';
    check = 'Compare the crossing supports and the barrier state after activating the control.';
  } else if (pairedLanding && before.actor !== after.actor) {
    purpose = 'Use the observed paired landing';
    why = plan.reflectionTrial
      ? 'The visible mark agrees with the projected reflection. This input tests whether the piece can reach that landing.'
      : 'The paired landing offers access from this position. Its location is projected from the measured reflection and the visible landing mark.';
    check = `Check that the outlined piece appears at the paired landing at ${where} and compare the movable pieces.`;
  } else if (addedSupport) {
    purpose = 'Prepare another square that can support a crossing';
    why = 'The crossing route needs another usable square. This interaction is projected to create a support at that position.';
    check = 'Check the newly projected support and what happens to the pieces that interact with it.';
  } else if (movedSupport) {
    purpose = 'Move the support into the crossing route';
    why = 'The measured movement can shift the support onto the crossing route, creating a square that the outlined piece can use.';
    check = `Check the support’s new position and the landing at ${where}.`;
  } else if (onSupport) {
    purpose = 'Cross using the support beneath the piece';
    why = 'The projected landing is reachable because the measured support can hold the outlined piece at that square.';
  } else if (plan.composition?.at === index) {
    why = 'Earlier moves put these two pieces in contact range. This step tests whether combining them has a joint effect.';
    check = plan.composition.opens?.length ? 'Check that the matched barrier opens when the two pieces interact.'
      : 'Compare both pieces and the surrounding board for a change caused by the interaction.';
  } else if (plan.composition) {
    const interaction = plan.composition.target[0] !== plan.composition.target[1];
    const remaining = plan.steps.length - index - 1;
    if (interaction) {
      const [first, second] = plan.composition.target.map(cell => squareName(cell, plan.memory.profile));
      why = `The route goes through ${where} to bring the two pieces into contact at ${first} and ${second}.`;
    } else {
      const destination = squareName(exit ?? plan.target, plan.memory.profile);
      const pieces = placed.length ? ` The outline carries a piece to ${squareName(placed[0]!, plan.memory.profile)} on this move.`
        : ' The placed pieces keep their positions on this move.';
      why = `This step goes through ${where} toward ${destination}. The projected route has ${remaining} ${remaining === 1 ? 'move' : 'moves'} left.${pieces}`;
    }
  } else if (placed.some(cell => plan.marks[cell])) {
    purpose = 'Place a movable piece on the marked control';
    why = `The outline is projected to carry a piece onto ${fieldControlName(placed.filter(cell => plan.marks[cell]), plan.memory.profile)} so it keeps the mark occupied.`;
  } else if (plan.bridge && control) {
    const remaining = plan.bridge.commands - index;
    const duration = `${remaining} ${remaining === 1 ? 'command' : 'commands'} including this one`;
    why = plan.bridge.linked ? `The route goes through ${where} to place a piece on ${control}. The projected placement takes ${duration}.`
      : `The route goes through ${where} to occupy ${control} and test whether a crossing appears. The projected approach takes ${duration}.`;
  } else if (plan.bridge) {
    const remaining = plan.bridge.commands - index, destination = squareName(plan.target, plan.memory.profile);
    why = `The crossing route goes through ${where} toward ${destination}. The projected route has ${remaining} ${remaining === 1 ? 'command' : 'commands'} left including this one.`;
  } else if (placed.length) {
    why += ' A piece within the outline moves with the controlled piece in this step.';
  }
  if (index === 0 && plan.localRoute) {
    const commands = plan.localRoute.commands;
    why += ` SIC found ${commands} ${commands === 1 ? 'command' : 'commands'} to reach this objective.`;
  }
  return { choice, purpose, why, expected: check, evidence };
}

export function explainFieldCarrySteps(plan: FieldCarryPlan, rows: NativeRows) {
  const scene = plan.observe ? undefined : picture(rows, plan.memory, plan.marks);
  return plan.steps.map((_, index) => explainFieldCarryStep(plan, index, scene?.exit, scene?.gates));
}

export function describeFieldCarryReturn(plan: FieldCarryPlan, index: number, first: NativeRows, second: NativeRows,
  matched: boolean) {
  const { before, after, placed, vacated, supportAt, movedSupport, addedSupport, onSupport } = fieldStep(plan, index);
  const profile = plan.memory.profile;
  if (plan.observe) {
    const returned = subject(second, profile);
    if (!returned) return 'The return did not establish a new position for the outlined piece.';
    if (returned.actor === plan.start.actor) return 'The outlined piece kept its position during this input.';
    return `This input moved the outline and the controlled piece to ${squareName(returned.actor, profile)}.`;
  }
  if (!matched) return 'The visible piece positions or access conditions differ from the projection. SIC stops this route to compare the returned board.';
  if (plan.bridge?.probeAt === index || plan.testControl && index === plan.steps.length - 1) {
    const prior = picture(first, plan.memory, plan.marks), next = picture(second, plan.memory, plan.marks);
    if (prior && next) {
      const support = newSupport(prior, next, plan.memory);
      if (support) return `The tested control revealed a crossing support at ${squareName(support.supportAt, profile)}.`;
      const oldGates = new Map(prior.gates.map(gate => [gate.at, gate.closed]));
      const reactions = next.gates.filter(gate => oldGates.has(gate.at) && oldGates.get(gate.at) !== gate.closed);
      if (reactions.length) return reactions.map(gate => `The barrier at ${squareName(gate.at, profile)} ${gate.closed ? 'closed' : 'opened'}.`).join(' ');
    }
    return 'The tested control changed the visible access condition of a barrier.';
  }
  if (plan.composition?.at === index) {
    if (plan.composition.opens?.length) return 'The two pieces reached the tested arrangement and the matched barrier opened.';
    const scene = picture(second, plan.memory, plan.marks);
    if (scene) {
      const actual = withMotifs(scene, second, profile, plan.composition.signatures);
      if (actual.bodies.length < after.bodies.length) return 'After contact, the two pieces were no longer visible as separate pieces in the tested arrangement.';
    }
    return 'The two pieces reached the intended contact arrangement.';
  }
  const landing = `The outlined piece reached ${squareName(after.actor, profile)}.`;
  const occupied = heldFieldMarks(plan.marks, after);
  const markResult = occupied.length ? ` The return shows the ${occupied.length === 1 ? 'mark' : 'marks'} at ${fieldMarkSites(occupied, profile)} occupied.`
    : Object.keys(plan.marks).length ? ' The tracked controls are free at the return.' : '';
  if (addedSupport && supportAt) return `${landing} A new crossing support appeared at ${squareName(supportAt, profile)}.${markResult}`;
  if (movedSupport && supportAt) return `${landing} The crossing support shifted to ${squareName(supportAt, profile)}.${markResult}`;
  if (onSupport) return `${landing} The piece now occupies the crossing support.${markResult}`;
  let movement = placed.length ? `Movable pieces occupy ${placed.length} new squares.`
    : after.bodies.length < before.bodies.length ? 'Fewer separate movable pieces are visible after this step.'
      : 'The movable pieces kept their positions.';
  if (placed.length === 1) movement = vacated.length === 1
    ? `A movable piece left ${squareName(vacated[0]!, profile)} and appeared at ${squareName(placed[0]!, profile)}.`
    : `A movable piece appeared at ${squareName(placed[0]!, profile)}.`;
  return `${landing} ${movement}${markResult}`;
}

// Re-read the public board for the explanation. The native verdict on a
// control probe certifies a change, not which passage opened or who held it.
export function readBridgeFrame(rows: NativeRows, memory: FieldCarryMemory, marks: Marks) {
  const scene = picture(rows, memory, marks);
  if (!scene) return;
  const { pose } = chartForBridge(scene, rows, memory);
  return { pose, gates: scene.gates, preview: scene.preview };
}

// Read the two public boards independently for the explanation. A contact
// search tracks the motifs it selected, even before their first movement.
export function readCarryReturn(before: NativeRows, after: NativeRows, reader: FieldCarryMemory, marks: Marks, signatures?: string[]) {
  const first = picture(before, reader, marks), last = picture(after, reader, marks);
  if (!first || !last) return;
  const pose = (scene: Scene, rows: NativeRows) => signatures
    ? withMotifs(scene, rows, reader.profile, signatures)
    : chartForBridge(scene, rows, reader).pose;
  return { start: pose(first, before), end: pose(last, after), gates: first.gates, returned: last.gates,
    preview: first.preview, created: newSupport(first, last, reader)?.supportAt };
}
