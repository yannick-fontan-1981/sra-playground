import { pushStep, type State } from './push-step.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';

// Infer lattice and roles from repeated borders, insets and shared pigments.
// A crate on a socket has the socket's border pigment on its exposed edge.
// A second cursor, unknown motif or ambiguous lattice invalidates the model.
export function readTransport(rows: NativeRows) {
  const bg = rows[0]?.[0];
  if (bg === undefined) return;
  let x = Infinity,
    y = Infinity,
    right = -1,
    bottom = -1;
  rows.forEach((row, j) =>
    row.forEach((c, i) => {
      if (c !== bg) {
        x = Math.min(x, i);
        y = Math.min(y, j);
        right = Math.max(right, i);
        bottom = Math.max(bottom, j);
      }
    }),
  );
  const models = [];
  for (let size = 4; size <= 12; size++) {
    const width = (right - x + 1) / size,
      height = (bottom - y + 1) / size;
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 3 || height < 3) continue;
    const model = decode(rows, x, y, size, width, height, bg);
    if (model) models.push(model);
  }
  if (models.length === 1) return models[0];
}

function decode(
  rows: NativeRows,
  x: number,
  y: number,
  size: number,
  width: number,
  height: number,
  bg: number,
) {
  const floor = new Set<number>(),
    goals: number[] = [],
    boxes: number[] = [],
    edges: number[] = [];
  let player = -1,
    ground: number | undefined,
    socket: number | undefined,
    walls = 0;
  for (let p = 0; p < width * height; p++) {
    const at = (i: number, j: number) =>
      rows[y + Math.floor(p / width) * size + j]![x + (p % width) * size + i]!;
    const a = at(0, 0),
      edge = at(size - 1, size - 1),
      core = at(1, 1);
    const matches = (f: (i: number, j: number) => number) => {
      for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) if (at(i, j) !== f(i, j)) return false;
      return true;
    };
    if (a !== edge) {
      if (
        !matches((i, j) =>
          Math.max(i, j) === size - 1 ? edge : !i || !j || Math.max(i, j) === size - 2 ? a : core,
        )
      )
        return;
      if (a === core) {
        walls++;
        continue;
      }
      boxes.push(p);
      edges.push(edge);
    } else {
      const body = at(2, 1);
      if (
        !matches((i, j) => (!i || !j || Math.max(i, j) === size - 1 ? a : i === 1 && j === 1 ? core : body))
      )
        return;
      if (core !== body) {
        if (player !== -1) return;
        player = p;
      } else if (a === body) {
        if (a === bg) continue;
        if (ground !== undefined && ground !== a) return;
        ground = a;
      } else {
        if (body !== bg || (socket !== undefined && socket !== a)) return;
        socket = a;
      }
    }
    floor.add(p);
  }
  if (player < 0 || !walls || !boxes.length || ground === undefined) return;
  const base = rows[y + Math.floor(player / width) * size]![x + (player % width) * size]!;
  if (base !== ground) {
    if (socket !== undefined && base !== socket) return;
    socket = base;
  }
  for (const edge of edges)
    if (edge !== ground) {
      if (socket !== undefined && edge !== socket) return;
      socket = edge;
    }
  if (socket === undefined || socket === ground) return;
  for (const p of floor) {
    if (p % width === 0 || p % width === width - 1 || p < width || p >= width * (height - 1)) return;
    if (rows[y + Math.floor(p / width) * size]![x + (p % width) * size] === socket) goals.push(p);
  }
  boxes.forEach((p, i) => {
    if (edges[i] === socket) goals.push(p);
  });
  goals.sort((a, b) => a - b);
  if (goals.length !== boxes.length || new Set(goals).size !== goals.length) return;
  const directions = [-width, width, -1, 1];
  const layout = [width, height, [...floor].join(','), goals.join(',')].join('/');
  return {
    width,
    height,
    floor,
    directions,
    goals,
    start: { boxes, player },
    layout,
    step: pushStep(floor, directions),
    solved: (s: State) => s.boxes.every((p) => goals.includes(p)),
  };
}
export type Scene = NonNullable<ReturnType<typeof readTransport>>;
export const pose = (s: State) =>
  s.player +
  '/' +
  s.boxes
    .slice()
    .sort((a, b) => a - b)
    .join(',');
export function encode(scene: Scene) {
  const { width, height, start, goals, floor } = scene;
  return Array.from({ length: height }, (_, r) =>
    Array.from({ length: width }, (_, c) => {
      const p = r * width + c,
        goal = goals.includes(p);
      if (!floor.has(p)) return '#';
      if (start.player === p) return goal ? '+' : '@';
      if (start.boxes.includes(p)) return goal ? '*' : '$';
      return goal ? '.' : ' ';
    }).join(''),
  ).join('\n');
}
