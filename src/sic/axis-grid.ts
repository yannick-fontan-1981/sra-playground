import type { NativeRows, NativePoint, NativeBox } from '../logos-engine/v6-native-types.ts';

// Working coordinates follow the visible lines. This involution is used in
// both directions: the authorizing click and its proof stay in public space.
export type Axes = { columns?: true };
export type AxisGrid = Axes & { x: number; y: number; pitch: number };
export type Cell = { col: number; row: number };
export function swapRows(rows: NativeRows): NativeRows {
  return (rows[0] ?? []).map((_, i) => rows.map((row) => row[i]!));
}
export function swapBox([l, t, r, b]: NativeBox): NativeBox {
  return [t, l, b, r];
}
export function screenPoint(axes: Axes, x: number, y: number): NativePoint {
  return axes.columns ? [y, x] : [x, y];
}
export function cellAt(grid: AxisGrid, x: number, y: number): Cell {
  const [i, j] = screenPoint(grid, x, y);
  return { col: Math.floor((i - grid.x) / grid.pitch), row: Math.floor((j - grid.y) / grid.pitch) };
}
export function cellBounds(grid: AxisGrid, { col, row }: Cell, length = 1): NativeBox {
  const x = grid.x + col * grid.pitch,
    y = grid.y + row * grid.pitch;
  const b: NativeBox = [x, y, x + length * grid.pitch - 1, y + grid.pitch - 1];
  return grid.columns ? swapBox(b) : b;
}
export function cellCenter(grid: AxisGrid, { col, row }: Cell, length = 1): NativePoint {
  return screenPoint(
    grid,
    grid.x + col * grid.pitch + Math.floor((length * grid.pitch) / 2),
    grid.y + row * grid.pitch + Math.floor(grid.pitch / 2),
  );
}
export function cellMark(rows: NativeRows, grid: AxisGrid, cell: Cell) {
  const [l, t, r, b] = cellBounds(grid, cell);
  if (l < 0 || t < 0 || b >= rows.length || r >= (rows[0]?.length ?? 0)) return;
  const patch = rows.slice(t, b + 1).map((line) => line.slice(l, r + 1));
  const aligned = grid.columns ? swapRows(patch) : patch;
  const colors = new Map<number, number>();
  for (const line of aligned)
    for (const value of line) {
      if (!Number.isSafeInteger(value)) return;
      if (!colors.has(value)) colors.set(value, colors.size);
    }
  if (colors.size < 2 || aligned.some((line) => line.length !== grid.pitch)) return;
  return JSON.stringify(aligned.map((line) => line.map((color) => colors.get(color))));
}
