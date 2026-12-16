import { permitted, pushable } from './context-material.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeRows, NativeExecution } from '../logos-engine/v6-native-types.ts';
import { findRelayPlan, relayAxes, type RelayState, type RelayModel } from './observed-relay-plan.ts';
import { planMovingPassages, planSuppliedPassages } from './context-passages.ts';
import { uniqueConnector } from './motion-subjects.ts';
import {
  advanceDelivery,
  confirmsDelivery,
  keyFor,
  readDelivery,
  type Delivery,
} from './context-delivery.ts';

type Material = {
  ink: number;
  floor: number;
  load: number;
  goal: number;
  pass?: number;
  surfaces?: number[];
  loads?: number[];
  order?: number;
  cue: 'key' | 'neighborhood' | 'both';
};
type Grid = { pitch: number; left: number; top: number; tip: number; roles: Material[] };
export type Board = {
  grid: Grid;
  cells: Record<number, number>;
  positions: number[];
  active: number;
  delivery?: Delivery;
  under?: Record<number, number>;
};
export const directions = ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'];
type Piece = { x: number; y: number; ink: number; size: number; marked: boolean };
const cell = (x: number, y: number) => x + 64 * y;
const at = (rows: NativeRows, g: Pick<Grid, 'pitch' | 'left' | 'top'>, n: number, i: number, j: number) =>
  rows[g.top + (n >> 6) * g.pitch + j]?.[g.left + (n % 64) * g.pitch + i];
const inkAt = (rows: NativeRows, g: Grid, n: number) => {
  const v = at(rows, g, n, 0, 0);
  if (v === undefined) return;
  for (let i = 0; i < g.pitch; i++) for (let j = 0; j < g.pitch; j++) if (at(rows, g, n, i, j) !== v) return;
  return v;
};
function* lattice(rows: NativeRows, g: Grid) {
  for (let y = 0; g.top + (y + 1) * g.pitch <= rows.length; y++)
    for (let x = 0; g.left + (x + 1) * g.pitch <= rows[0]!.length; x++) yield cell(x, y);
}
const only = <T>(xs: T[]) => (xs.length === 1 ? xs[0] : undefined);
const solid = (patch: number[]) => (patch.length > 0 && new Set(patch).size === 1 ? patch[0] : undefined);

// Two independent cues: a repeated color key beside each token and a
// homogeneous local medium containing one isolated foreign material.
function colorKey(rows: NativeRows, squares: Piece[], role: Piece) {
  const matches = [];
  for (const key of squares.filter((k) => k.ink === role.ink && k !== role && k.marked === role.marked)) {
    const { size: q, x, y } = key;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const item = squares.find((p) => p.x === x + dx * q && p.y === y + dy * q && p.size === q && !p.marked);
      if (!item) continue;
      for (const sign of [-1, 1]) {
        const strip: number[] = [];
        for (const square of [key, item])
          for (let j = 0; j < q; j++)
            for (let i = 0; i < q; i++)
              strip.push(rows[square.y + dx * sign * q + j]?.[square.x + dy * sign * q + i] ?? -1);
        const floor = solid(strip);
        if (floor !== undefined && floor >= 0 && new Set([floor, item.ink, role.ink]).size === 3)
          matches.push({ floor, load: item.ink, order: sign * (dx * y + dy * x) });
      }
    }
  }
  return only(matches);
}

function surface(rows: NativeRows, g: Grid, position: number, goal: number) {
  const floor = solid(relayAxes.map((d) => inkAt(rows, g, position + d) ?? -1));
  if (floor === undefined || floor < 0) return;
  const domain = new Set([position, goal]);
  const boundary = new Set<number>();
  for (const n of domain)
    for (const d of relayAxes) {
      const next = n + d;
      if (domain.has(next)) continue;
      if (inkAt(rows, g, next) === floor) domain.add(next);
      else boundary.add(next);
    }
  const candidates = [...boundary].filter((n) => {
    const ink = inkAt(rows, g, n);
    return (
      ink !== undefined &&
      ink !== floor &&
      relayAxes.every((d) => inkAt(rows, g, n + d) !== ink) &&
      relayAxes.filter((d) => domain.has(n + d) || inkAt(rows, g, n + d) === floor).length >= 3
    );
  });
  const load = only(candidates);
  if (load !== undefined) return { floor, load: inkAt(rows, g, load)! };
}

// Match the token and its perforated destination on the same inferred
// lattice. Neither position, handedness nor absolute colors are identifiers.
export function readBoard(rows: NativeRows): Board | undefined {
  const squares: Piece[] = [];
  const rounded: Piece[] = [];
  for (const {
    bbox: [x, y, r, b],
    area,
    color,
  } of geometricComponents(rows)) {
    const size = r - x + 1;
    if (size >= 3 && size === b - y + 1 && size * size - area <= 1)
      squares.push({ x, y, size, ink: color, marked: area !== size * size });
    if (size >= 5 && size % 2 === 1 && size === b - y + 1 && size * size - area === 5)
      rounded.push({ x, y, size, ink: color, marked: true });
  }
  if (squares.length > 64) return;
  const boards: Board[] = [];
  for (const cursor of squares.filter((p) => p.marked && p.size % 2 === 1)) {
    const pitch = cursor.size,
      mid = pitch >> 1,
      tip = rows[cursor.y + mid]![cursor.x + mid]!;
    if (tip === cursor.ink) continue;
    const anchor = keyFor(rows, squares, cursor.ink, true);
    const grid: Grid = { pitch, tip, left: cursor.x % pitch, top: cursor.y % pitch, roles: [] };
    const positions: number[] = [],
      cells: Record<number, number> = {};
    let active = -1,
      ambiguous = false;
    for (const token of squares.filter(
      (t) => t.size === pitch && t.x % pitch === grid.left && t.y % pitch === grid.top,
    )) {
      const position = cell((token.x - grid.left) / pitch, (token.y - grid.top) / pitch);
      const marks = [...lattice(rows, grid)].filter(
        (n) =>
          n !== position &&
          [
            [0, 0],
            [pitch - 1, 0],
            [0, pitch - 1],
            [pitch - 1, pitch - 1],
            [mid, mid],
          ].every(([x, y]) => at(rows, grid, n, x!, y!) === token.ink) &&
          [
            [mid, 0],
            [0, mid],
            [pitch - 1, mid],
            [mid, pitch - 1],
          ].every(([x, y]) => at(rows, grid, n, x!, y!) !== token.ink),
      );
      if (marks.length > 1) {
        ambiguous = true;
        break;
      }
      const goal = only(marks);
      if (goal === undefined) continue;
      const band = keyFor(
        rows,
        squares,
        token.ink,
        token.marked,
        anchor ? { axis: anchor.axis, multiple: true } : undefined,
      );
      const key = band
          ? {
              floor: band.floor,
              load: band.load,
              pass: band.peer,
              order: band.order,
              ...(band.loads.length > 1 ? { loads: band.loads } : {}),
              ...(band.surfaces.length > 2 ? { surfaces: band.surfaces } : {}),
            }
          : colorKey(rows, squares, token),
        local = surface(rows, grid, position, goal);
      if (key && local && (key.floor !== local.floor || key.load !== local.load)) {
        ambiguous = true;
        break;
      }
      const material = key ?? local;
      if (!material) continue;
      if (token.marked) {
        if (token !== cursor) {
          ambiguous = true;
          break;
        }
        active = positions.length;
      }
      grid.roles.push({
        ...material,
        goal,
        ink: token.ink,
        cue: key && local ? 'both' : key ? 'key' : 'neighborhood',
      });
      positions.push(position);
    }
    if (
      ambiguous ||
      active < 0 ||
      positions.length < 2 ||
      (positions.length > 2 &&
        new Set(grid.roles.flatMap((r) => (r.order === undefined ? [] : [r.order]))).size !==
          positions.length) ||
      new Set(grid.roles.map((r) => r.ink)).size !== positions.length
    )
      continue;
    if (!grid.roles.some((r, i) => grid.roles.some((s, j) => i !== j && s.floor === r.load))) continue;
    if (positions.length > 2) {
      const pairs = grid.roles
        .map((r, i) => ({ r, n: positions[i]!, active: i === active }))
        .sort((a, b) => a.r.order! - b.r.order!);
      grid.roles = pairs.map((t) => t.r);
      positions.splice(0, positions.length, ...pairs.map((t) => t.n));
      active = pairs.findIndex((t) => t.active);
    }
    for (const n of lattice(rows, grid)) {
      const color = inkAt(rows, grid, n);
      if (color !== undefined && grid.roles.some((r) => permitted(r, color) || pushable(r, color)))
        cells[n] = color;
    }
    grid.roles.forEach((r, i) => {
      cells[positions[i]!] = r.floor;
      cells[r.goal] = r.floor;
    });
    boards.push({ grid, cells, positions, active });
  }
  if (!boards.length && rounded.length && rounded.length <= 8) return readDelivery(rows, squares, rounded);
  return only(boards);
}

const materialCells = (b: Board, value: number) =>
  Object.keys(b.cells)
    .map(Number)
    .filter((n) => b.cells[n] === value);
function field(b: Board, actor: number) {
  const r = b.grid.roles[actor]!,
    others = b.positions.filter((_, i) => i !== actor);
  const loads = materialCells(b, r.load).filter((n) => !others.includes(n));
  const floor = new Set([...materialCells(b, r.floor), ...loads].filter((n) => !others.includes(n)));
  const state: RelayState = { actors: [b.positions[actor]!], loads, reflectors: [], supports: [] };
  return { floor, state };
}
export type Intent = { actor: number; axis: number };
const distance = (a: number, b: number) => Math.abs((a % 64) - (b % 64)) + Math.abs((a >> 6) - (b >> 6));
async function route(b: Board, actor: number, deliver: number | undefined, execution?: NativeExecution) {
  const { floor, state } = field(b, actor),
    goal = b.grid.roles[actor]!.goal;
  const model: RelayModel = {
    floor,
    water: new Set(),
    arms: [],
    trigger: '',
    goals: [goal],
    plate: null,
    gates: [],
    capacity: [1],
    controls: [relayAxes.map((axis) => ({ axis, action: String(axis) }))],
  };
  const accept = (s: RelayState) =>
    s.actors[0] === goal && (deliver === undefined || s.loads.includes(deliver));
  if (accept(state)) return [];
  const path = await findRelayPlan(model, state, {
    maxNodes: 4096,
    singleStep: true,
    signal: execution?.signal,
    yieldControl: execution?.yieldControl ?? (async () => {}),
    objective: {
      accept,
      rank: (s) =>
        distance(s.actors[0]!, goal) +
        (deliver === undefined ? 0 : 5 * Math.min(...s.loads.map((n) => distance(n, deliver)))),
    },
  });
  return path?.map((t) => ({ actor, axis: Number(t.action) }));
}

export function advance(b: Board, { actor, axis }: Intent): Board | undefined {
  const role = b.grid.roles[actor];
  if (!role || !relayAxes.includes(axis)) return;
  if (b.delivery) return advanceDelivery(b, { actor, axis });
  const target = b.positions[actor]! + axis,
    beyond = target + axis;
  if (b.positions.includes(target)) return;
  const cells = { ...b.cells },
    positions = b.positions.slice();
  let under = b.under;
  const walkable = (n: number) => permitted(role, cells[n]);
  if (pushable(role, cells[target])) {
    if (!walkable(beyond) || positions.includes(beyond)) return;
    if (role.pass !== undefined) {
      under = { ...b.under, [beyond]: cells[beyond]! };
      delete under[target];
    }
    cells[beyond] = cells[target]!;
    cells[target] = b.under?.[target] ?? role.floor;
  } else if (!walkable(target)) return;
  positions[actor] = target;
  return { ...b, cells, positions, active: actor, ...(under ? { under } : {}) };
}

// Try each ordering. A direct arrival is sufficient when both routes exist.
// Otherwise require the producer to leave material at the missing connection.
export async function connectRoles(b: Board, execution?: NativeExecution) {
  if (b.grid.roles.length > 2) {
    const mobile = await planMovingPassages(b, advance, execution);
    if (mobile || execution?.signal?.aborted) return mobile;
    return planSuppliedPassages(b, advance, execution);
  }
  const choices: Intent[][] = [];
  for (const [consumer, role] of b.grid.roles.entries()) {
    const producer = 1 - consumer,
      source = b.grid.roles[producer]!;
    const { floor, state } = field(b, consumer);
    const gap =
      role.floor === source.load
        ? uniqueConnector(floor, new Set(materialCells(b, source.floor)), state.actors[0]!, [role.goal])
        : undefined;
    const prefix = await route(b, producer, gap, execution);
    if (!prefix) continue;
    let pose: Board | undefined = b;
    for (const step of prefix) pose = pose && advance(pose, step);
    if (!pose || (gap !== undefined && pose.cells[gap] !== role.floor)) continue;
    const finish = await route(pose, consumer, undefined, execution);
    if (finish) choices.push([...prefix, ...finish]);
  }
  return choices.sort((a, b) => a.length - b.length)[0];
}

export function confirms(b: Board, rows: NativeRows) {
  if (b.delivery) return confirmsDelivery(b, rows);
  const g = b.grid,
    q = g.pitch,
    mid = q >> 1;
  for (const [key, value] of Object.entries(b.cells)) {
    const n = Number(key),
      token = b.positions.indexOf(n);
    const mark = g.roles.find((r, i) => r.goal === n && (token < 0 || token === i));
    if (!mark && token < 0) {
      if (inkAt(rows, g, n) !== value) return false;
      continue;
    }
    if (mark && token < 0 && value !== mark.floor) {
      if (inkAt(rows, g, n) !== value) return false;
      continue;
    }
    const ink = token >= 0 ? g.roles[token]!.ink : mark!.ink;
    for (let i = 0; i < q; i++)
      for (let j = 0; j < q; j++) {
        const v = at(rows, g, n, i, j),
          center = i === mid && j === mid;
        const corner = (i === 0 || i === q - 1) && (j === 0 || j === q - 1);
        if (center && token === b.active) {
          if (v !== g.tip) return false;
        } else if (!mark || center || corner === token < 0) {
          if (v !== ink) return false;
        } else if (v === ink || v === undefined) return false;
      }
  }
  return true;
}
