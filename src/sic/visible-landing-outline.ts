import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { inferFrameRoleGrid } from './frame-role-hypotheses.ts';

export type LandingOutline = { readonly landing: NativeBox; readonly actor: NativeBox; readonly ink: number };

function tile(rows: NativeRows, [left, top, right, bottom]: NativeBox): number[] {
  return rows.slice(top, bottom + 1).flatMap(row => row.slice(left, right + 1));
}

function crossAt(pixels: readonly number[], pitch: number) {
  const mid = Math.floor(pitch / 2), ink = pixels[mid * pitch + mid]!;
  const arms = pixels.filter((_, index) => Math.floor(index / pitch) === mid || index % pitch === mid);
  const corners = pixels.filter((_, index) => Math.floor(index / pitch) !== mid && index % pitch !== mid);
  const accent = arms.filter(value => value !== ink);
  if (corners.includes(ink) || accent.length > 1 || (accent.length && corners.includes(accent[0]!))) return;
  return { ink, marker: accent[0] };
}

/** Test a newly drawn outline over a patterned surface after a marked piece visibly moves. */
export function observeLandingOutline(before: NativeRows, after: NativeRows): LandingOutline | undefined {
  const grid = inferFrameRoleGrid(before);
  if (!grid || grid.cellWidthPx !== grid.cellHeightPx || grid.cellWidthPx < 3 || grid.cellWidthPx % 2 === 0) return;
  const { cellWidthPx: pitch, originXPx, originYPx, columns, rows } = grid;
  const outlines: NativeBox[] = [], moved: { box: NativeBox; ink: number }[] = [];
  const boxAt = (column: number, row: number): NativeBox => {
    const left = originXPx + column * pitch, top = originYPx + row * pitch;
    return [left, top, left + pitch - 1, top + pitch - 1];
  };
  for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
    const box = boxAt(column, row), old = tile(before, box), current = tile(after, box);
    const cross = crossAt(current, pitch);
    if (!cross || old.every((ink, index) => ink === current[index])) continue;
    if (cross.marker === undefined) {
      const alternating = old[0] !== old[1] && old.every((ink, i) => ink === old[(Math.floor(i / pitch) + i % pitch) % 2]);
      const middle = Math.floor(pitch / 2);
      if (alternating && current.every((ink, index) => ink === old[index] || Math.floor(index / pitch) === middle || index % pitch === middle)) {
        outlines.push(box);
      }
    } else if (crossAt(old, pitch)?.ink !== cross.ink) {
      const neighbors: NativePoint[] = [[column - 1, row], [column + 1, row], [column, row - 1], [column, row + 1]];
      const departed = neighbors.some(([x, y]) => {
        if (x < 0 || y < 0 || x >= columns || y >= rows) return false;
        const earlier = boxAt(x, y), previous = crossAt(tile(before, earlier), pitch);
        return previous?.ink === cross.ink && previous.marker === cross.marker && crossAt(tile(after, earlier), pitch)?.ink !== cross.ink;
      });
      if (departed) moved.push({ box, ink: cross.ink });
    }
  }
  if (outlines.length !== 1 || moved.length !== 1) return;
  return { landing: outlines[0]!, actor: moved[0]!.box, ink: moved[0]!.ink };
}

export function reachedLandingOutline(rows: NativeRows, outline: LandingOutline): boolean {
  const pitch = outline.landing[2] - outline.landing[0] + 1;
  return crossAt(tile(rows, outline.landing), pitch)?.ink === outline.ink
    && crossAt(tile(rows, outline.actor), pitch)?.ink !== outline.ink;
}
