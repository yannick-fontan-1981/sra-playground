import type { NativeRows, NativeExecution } from '../logos-engine/v6-native-types.ts';
import type { Board, Intent } from './context-board.ts';
import { findRelayPlan, relayAxes, type RelayModel, type RelayState } from './observed-relay-plan.ts';
import { diagnoseAccess } from './access-diagnosis.ts';

export type Delivery = {
  ground: Record<number, number>;
  sites: number[];
  owner: number;
  stamp: number;
};
type Piece = { x: number; y: number; ink: number; size: number; marked: boolean };
const only = <T>(xs: T[]) => (xs.length === 1 ? xs[0] : undefined);
const all = (ns: number[], v: number) => ns.every((n) => n === v);

function glyph(q: number) {
  const center = (q * q - 1) / 2;
  const corners = [0, q - 1, q * q - q, q * q - 1];
  const cross = [center - 1, center + 1, center - q, center + q];
  const diagonals = [center - q - 1, center - q + 1, center + q - 1, center + q + 1];
  return {
    center,
    corners,
    cross,
    diagonals,
    token: [...corners, ...diagonals, center],
    filled: [...cross, ...diagonals, center],
  };
}
function patch(rows: NativeRows, g: Board['grid'], n: number) {
  const q = g.pitch,
    x = g.left + (n % 64) * q,
    y = g.top + (n >> 6) * q;
  return Array.from({ length: q * q }, (_, i) => rows[y + Math.floor(i / q)]![x + (i % q)]!);
}
function matches(p: number[], background: number, mask: number[], ink: number) {
  return p.every((v, i) => v === (mask.includes(i) ? ink : background));
}

// A two-band key relates a token, a movable material and the surfaces
// that can be traversed. Infer its orientation, not its screen location.
function keyFor(rows: NativeRows, pieces: Piece[], ink: number, marked: boolean) {
  const readings = [];
  for (const a of pieces.filter((p) => p.ink === ink && p.marked === marked && p.size % 2 === 0)) {
    const { size: q } = a;
    for (const [x, y] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const b = pieces.find((p) => p.x === a.x + x * q && p.y === a.y + y * q && p.size === q && !p.marked);
      if (!b) continue;
      for (const sign of [1, -1]) {
        const stripes = [0, 1].map((k) => {
          const colors = new Set<number | undefined>();
          for (const chip of [a, b])
            for (let i = 0; i < q; i++)
              for (let j = (k * q) / 2; j < ((k + 1) * q) / 2; j++) {
                const offset = sign === 1 ? q + j : -1 - j;
                colors.add(
                  rows[chip.y + Math.abs(y) * i + Math.abs(x) * offset]?.[
                    chip.x + Math.abs(x) * i + Math.abs(y) * offset
                  ],
                );
              }
          return only([...colors]);
        });
        const [floor, peer] = stripes;
        if (floor !== undefined && peer !== undefined && new Set([floor, peer, ink, b.ink]).size === 4)
          readings.push({ floor, peer, load: b.ink });
      }
    }
  }
  return only(readings);
}

export function readDelivery(rows: NativeRows, pieces: Piece[], cursors: Piece[]): Board | undefined {
  const found: Board[] = [];
  for (const cursor of cursors) {
    const q = cursor.size,
      { corners, center, diagonals, token, cross } = glyph(q);
    const tip = rows[cursor.y + (q >> 1)]![cursor.x + (q >> 1)]!;
    const key = keyFor(rows, pieces, cursor.ink, true);
    if (!key || tip === cursor.ink) continue;
    const other = keyFor(rows, pieces, key.peer, false);
    if (!other || other.peer !== cursor.ink || other.floor !== key.floor || other.load === key.load) continue;
    const grid: Board['grid'] = { pitch: q, tip, top: cursor.y % q, left: cursor.x % q, roles: [] };
    const marks = [cursor.ink, key.peer];
    const map = new Map<number, number[]>();
    for (let y = 0; grid.top + (y + 1) * q <= rows.length; y++)
      for (let x = 0; grid.left + (x + 1) * q <= rows[0]!.length; x++)
        map.set(x + 64 * y, patch(rows, grid, x + 64 * y));
    const positions: number[] = [],
      goals: number[] = [],
      sites: number[] = [],
      loads: number[] = [];
    let stamp: number | undefined;
    const cells: Record<number, number> = {},
      ground: Record<number, number> = {};
    for (const [n, p] of map) {
      if (all(p, p[0]!) && [key.floor, ...marks, key.load, other.load].includes(p[0]!)) {
        cells[n] = p[0]!;
        ground[n] = p[0] === other.load || p[0] === key.load ? key.floor : p[0]!;
      } else if (
        marks.some((ink) =>
          p.every((v, i) =>
            corners.includes(i) ? v === p[0] : v === (i === center && ink === cursor.ink ? tip : ink),
          ),
        ) &&
        p[0] === key.floor
      ) {
        positions.push(n);
        cells[n] = ground[n] = key.floor;
      } else if (matches(p, tip, token, cursor.ink)) {
        goals.push(n);
        cells[n] = ground[n] = key.floor;
      } else if (matches(p, key.load, cross, tip)) {
        sites.push(n);
        cells[n] = ground[n] = key.floor;
      } else if (
        p[0] === key.load &&
        p[diagonals[0]!] !== key.load &&
        matches(p, key.load, diagonals, p[diagonals[0]!]!)
      ) {
        stamp = p[diagonals[0]!]!;
        cells[n] = key.load;
        ground[n] = key.floor;
        loads.push(n);
      }
    }
    if (
      positions.length !== 2 ||
      goals.length !== 1 ||
      !sites.length ||
      sites.length !== loads.length ||
      stamp === undefined
    )
      continue;
    positions.sort((a, b) => Number(map.get(b)![center] === tip) - Number(map.get(a)![center] === tip));
    if (map.get(positions[0]!)![center] !== tip || map.get(positions[1]!)![center] !== key.peer) continue;
    grid.roles = [
      { ink: cursor.ink, load: key.load, floor: key.floor, goal: goals[0]!, cue: 'key' },
      { ink: key.peer, load: other.load, floor: key.floor, goal: positions[1]!, cue: 'key' },
    ];
    const board = { grid, positions, cells, active: 0, delivery: { owner: 0, ground, sites, stamp } };
    if (confirmsDelivery(board, rows)) found.push(board);
  }
  return only(found);
}

export function confirmsDelivery(b: Board, rows: NativeRows) {
  const { sites, owner, stamp } = b.delivery!,
    { tip, pitch: q, roles } = b.grid;
  const { corners, center, cross, diagonals, token, filled } = glyph(q);
  const main = roles[owner]!;
  for (const [k, color] of Object.entries(b.cells)) {
    const n = Number(k),
      p = patch(rows, b.grid, n),
      actor = b.positions.indexOf(n);
    if (actor >= 0) {
      const ink = roles[actor]!.ink;
      if (
        !p.every(
          (v, i) =>
            v ===
            (corners.includes(i)
              ? n === main.goal
                ? tip
                : color
              : i === center && actor === b.active
                ? tip
                : ink),
        )
      )
        return false;
    } else if (sites.includes(n)) {
      if (!matches(p, main.load, color === main.load ? filled : cross, tip)) return false;
    } else if (n === main.goal && color === main.floor) {
      if (!matches(p, tip, token, main.ink)) return false;
    } else if (color === roles[b.active]!.load) {
      if (!matches(p, color, diagonals, stamp)) return false;
    } else if (!all(p, color)) return false;
  }
  return true;
}

const walkable = (b: Board, actor: number, n: number) =>
  b.cells[n] === b.grid.roles[actor]!.floor || b.cells[n] === b.grid.roles[1 - actor]!.ink;
export function advanceDelivery(b: Board, { actor, axis }: Intent): Board | undefined {
  const target = b.positions[actor]! + axis,
    beyond = target + axis;
  const role = b.grid.roles[actor]!;
  if (b.positions.includes(target)) return;
  const positions = b.positions.slice();
  let cells = b.cells;
  if (cells[target] === role.load) {
    if (!walkable(b, actor, beyond) || positions.includes(beyond)) return;
    cells = { ...cells, [target]: b.delivery!.ground[target]!, [beyond]: role.load };
  } else if (!walkable(b, actor, target)) return;
  positions[actor] = target;
  return { ...b, positions, cells, active: actor };
}

// Use the existing single-actor solver for both the delivery and its
// preparation. The helper needs no personal goal to have a useful action.
export async function planDelivery(b: Board, execution?: NativeExecution) {
  const { sites, owner } = b.delivery!,
    helper = 1 - owner,
    roles = b.grid.roles;
  const pieces = (board: Board, index: number) =>
    Object.keys(board.cells)
      .map(Number)
      .filter((n) => board.cells[n] === roles[index]!.load);
  const occupied = (board: Board, index: number) => [board.positions[index]!, ...pieces(board, index)];
  const solve = async (actor: number, relaxed: boolean, avoid?: number[]) => {
    const foreign = occupied(b, 1 - actor);
    const loads = pieces(b, actor);
    const floor = new Set(
      Object.keys(b.cells)
        .map(Number)
        .filter(
          (n) =>
            (loads.includes(n) || walkable(b, actor, n) || (relaxed && foreign.includes(n))) &&
            (relaxed || !foreign.includes(n)),
        ),
    );
    const start: RelayState = { actors: [b.positions[actor]!], loads, reflectors: [], supports: [] };
    const goal = roles[actor]!.goal;
    const model: RelayModel = {
      floor,
      water: new Set(),
      plate: null,
      gates: [],
      arms: [],
      trigger: '',
      goals: [goal],
      capacity: [1],
      controls: [relayAxes.map((axis) => ({ axis, action: String(axis) }))],
    };
    const accept = (s: RelayState) =>
      avoid
        ? ![...s.actors, ...s.loads].some((n) => avoid.includes(n))
        : s.actors[0] === goal && sites.every((n) => s.loads.includes(n));
    if (accept(start)) return [];
    const path = await findRelayPlan(model, start, {
      singleStep: true,
      maxNodes: 4096,
      signal: execution?.signal,
      yieldControl: execution?.yieldControl ?? (async () => {}),
      objective: {
        accept,
        rank: (s) =>
          avoid
            ? [...s.actors, ...s.loads].filter((n) => avoid.includes(n)).length
            : sites.filter((n) => !s.loads.includes(n)).length * 4,
      },
    });
    return path?.map((step) => ({ actor, axis: Number(step.action) }));
  };
  const run = (steps: readonly Intent[], start: Board = b) => {
    let pose: Board | undefined = start;
    for (const step of steps) pose = pose && advanceDelivery(pose, step);
    return pose;
  };
  const corridor = new Set<number>();
  return diagnoseAccess<Intent>({
    signal: execution?.signal,
    search: (relaxed) => solve(owner, relaxed),
    accepts: (steps) => {
      const end = run(steps);
      return (
        !!end &&
        end.positions[owner] === roles[owner]!.goal &&
        sites.every((n) => end.cells[n] === roles[owner]!.load)
      );
    },
    conflict: (steps) => {
      const obstacles = occupied(b, helper);
      const relaxed = {
        ...b,
        positions: b.positions.map((n, i) => (i === helper ? -1 : n)),
        cells: { ...b.cells },
      };
      for (const n of obstacles) relaxed.cells[n] = b.delivery!.ground[n]!;
      let pose = relaxed,
        first = -1;
      for (const [i, t] of steps.entries()) {
        const next = advanceDelivery(pose, t);
        if (!next) return;
        for (const n of occupied(next, owner)) {
          corridor.add(n);
          if (first === -1 && obstacles.includes(n)) first = i;
        }
        pose = next;
      }
      const sites = obstacles.filter((n) => corridor.has(n));
      if (first !== -1) return { sites, first };
    },
    repair: () => solve(helper, false, [...corridor]),
  });
}
