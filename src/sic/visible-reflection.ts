import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { inferFrameRoleGrid, proposeFrameRoles } from './frame-role-hypotheses.ts';

export function diagonalAperture(pixels: readonly number[], pitch: number, floor: number,
  overlay: readonly number[] = [], pressureInk?: number): NativePoint[] | null {
  return readAperture(pixels, pitch, floor, overlay, pressureInk, false);
}

// Only for a hypothesis with independent evidence on the two rays. A
// partially painted triangle on its own must never create a reflector.
export function outlinedAperture(pixels: readonly number[], pitch: number, floor: number) {
  if(pitch<3 || pitch%2!==1 || pixels.length!==pitch*pitch) return null;
  return readAperture(pixels,pitch,floor,[],undefined,true);
}

function readAperture(pixels: readonly number[], pitch: number, floor: number,
  overlay: readonly number[], pressureInk: number | undefined, partial:boolean): NativePoint[] | null {
  for (const side of [-1, 1]) for (const reflection of [-1, 1]) {
    const groups = [new Set<number>(), new Set<number>(), new Set<number>()];
    for (const [index, value] of pixels.entries()) {
      if (overlay.includes(index)) continue;
      const x = index % pitch, y = Math.floor(index / pitch);
      const signed = (reflection === 1 ? x - y : pitch - 1 - x - y) * side;
      groups[Math.sign(signed) + 1]!.add(signed > 0 && value === pressureInk ? floor : value);
    }
    if (groups.some((group,i) => (!partial || i!==2) && group.size !== 1) || !groups[2]!.has(floor)
      || groups[0]!.has(floor) || groups[1]!.has(floor)
      || pressureInk !== undefined && (groups[0]!.has(pressureInk) || groups[1]!.has(pressureInk))
      || [...groups[0]!].some(ink => groups[1]!.has(ink))) continue;
    return [[reflection * side, 0], [0, -side]];
  }
  return null;
}

type Reflection = { pivot: NativeBox; distance: number };
type ReflectedSupport = Reflection & { source: NativeBox; landing: NativeBox; subject: number[]; medium: number; result: number[] };
type Grid = NonNullable<ReturnType<typeof inferFrameRoleGrid>>;

function pixelsAt(rows: NativeRows, [x, y]: NativePoint, pitch: number) {
  return rows.slice(y, y + pitch).flatMap(row => row.slice(x, x + pitch));
}

function boxAt([x, y]: NativePoint, pitch: number): NativeBox {
  return [x, y, x + pitch - 1, y + pitch - 1];
}

export function reflectionBetween(rows: NativeRows, returned: NativeRows | undefined, source: NativeBox, landing: NativeBox,
  floor: number): Reflection | undefined {
  const [x, y] = source, [u, v] = landing, pitch = source[2] - x + 1;
  const span = Math.abs(u - x);
  if (!span || span % pitch || span !== Math.abs(v - y)) return;
  const candidates = ([[x, v], [u, y]] as const).filter(pivot => {
    const tile = pixelsAt(rows, pivot, pitch);
    const settled = returned && pixelsAt(returned, pivot, pitch);
    if (settled && !tile.every((ink, index) => settled[index] === ink)) return false;
    const outline = outlinedCenter(pixelsAt(rows,[u,v],pitch),pitch);
    const axes = diagonalAperture(tile, pitch, floor)
      ?? (returned && outline !== undefined ? outlinedAperture(tile,pitch,floor) : null) ?? [];
    return ([source, landing] as const).every(([column, row]) => axes.some(([dx, dy]) =>
      column === pivot[0] + dx * span && row === pivot[1] + dy * span));
  });
  if (candidates.length === 1) return { pivot: boxAt(candidates[0]!, pitch), distance: span / pitch };
}

function visibleCells({ originXPx, originYPx, columns, rows, cellWidthPx }: Grid): NativePoint[] {
  return Array.from({ length: rows * columns }, (_, index) => [
    originXPx + (index % columns) * cellWidthPx, originYPx + Math.floor(index / columns) * cellWidthPx,
  ]);
}

function outlinedCenter(pixels: readonly number[], pitch: number): number | undefined {
  const center = Math.floor(pixels.length / 2), inside = pixels[center], outline = pixels[0];
  const border = pixels.filter((_, index) => index < pitch || index >= pixels.length - pitch
    || index % pitch === 0 || index % pitch === pitch - 1);
  if (inside !== outline && border.every(pixel => pixel === outline)) return inside;
}

/** Bind a unique disappearing ring to a new patterned surface across one stationary diagonal. */
export function measureReflectedSupport(before: NativeRows, after: NativeRows, palette: readonly string[]): ReflectedSupport | undefined {
  const grid = inferFrameRoleGrid(before);
  if (!grid || grid.cellWidthPx !== grid.cellHeightPx || grid.cellWidthPx < 3 || grid.cellWidthPx % 2 === 0) return;
  const floor = proposeFrameRoles(before, palette, grid)?.floor?.color;
  if (floor === undefined) return;
  const pitch = grid.cellWidthPx;
  const changed = visibleCells(grid).flatMap(point => {
    const prior = pixelsAt(before, point, pitch), current = pixelsAt(after, point, pitch);
    return prior.every((ink, index) => current[index] === ink) ? [] : [{ box: boxAt(point, pitch), prior, current }];
  });
  const formations = changed.flatMap(({ box, prior, current }) => {
    const medium = outlinedCenter(prior, pitch);
    const alternating = current[0] !== current[1] && current.every((ink, index) =>
      ink === current[(Math.floor(index / pitch) + index % pitch) % 2]);
    return medium !== undefined && medium !== floor && alternating ? [{ land: box, medium, current, outline: prior[0] }] : [];
  });
  if (formations.length !== 1) return;
  const { land, medium, current, outline } = formations[0]!;
  const sources = changed.flatMap(({ box, prior, current: next }) => {
    if (outlinedCenter(prior, pitch) === undefined || outlinedCenter(next, pitch) !== undefined
      || prior[0] === outline || !current.includes(prior[0]!)) return [];
    const relation = reflectionBetween(before, after, box, land, floor);
    return relation ? [{ ...relation, source: box, landing: land, subject: prior, medium, result: current }] : [];
  });
  return sources.length === 1 ? sources[0] : undefined;
}
