import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { inferFrameRoleGrid } from './frame-role-hypotheses.ts';

export type LandingOutline = { readonly landing: NativeBox; readonly actor: NativeBox; readonly ink: number };
export type LandingPeer = { readonly selected: NativeBox; readonly candidate: NativeBox;
  readonly ink: number; readonly peerInk: number; readonly marker: number };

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

export function landingPeers(rows: NativeRows, outline: LandingOutline, floor: number): LandingPeer[] {
  const grid = inferFrameRoleGrid(rows);
  if (!grid || grid.cellWidthPx !== grid.cellHeightPx) return [];
  const { cellWidthPx: pitch, originXPx, originYPx, columns, rows: height } = grid;
  const selected = crossAt(tile(rows, outline.landing), pitch);
  if (selected?.ink !== outline.ink || selected.marker === undefined) return [];
  const peers: LandingPeer[] = [];
  for (let row = 0; row < height; row++) for (let column = 0; column < columns; column++) {
    const x = originXPx + column * pitch, y = originYPx + row * pitch;
    const candidate: NativeBox = [x, y, x + pitch - 1, y + pitch - 1];
    const pixels = tile(rows, candidate), body = crossAt(pixels, pitch);
    if (body && body.ink !== selected.ink && body.marker === undefined && pixels[0] === floor
      && pixels[pitch - 1] === floor && pixels[pixels.length - pitch] === floor && pixels.at(-1) === floor) {
      peers.push({ selected: outline.landing, candidate, ink: selected.ink, peerInk: body.ink, marker: selected.marker });
    }
  }
  const distance = ([x, y]: NativeBox) => Math.abs(x - outline.actor[0]) + Math.abs(y - outline.actor[1]);
  return peers.sort((a, b) => distance(a.candidate) - distance(b.candidate));
}

export function selectionReachedPeer(rows: NativeRows, proof: LandingPeer): boolean {
  const pitch = proof.candidate[2] - proof.candidate[0] + 1;
  const selected = crossAt(tile(rows, proof.selected), pitch), peer = crossAt(tile(rows, proof.candidate), pitch);
  return selected?.ink === proof.ink && selected.marker === undefined
    && peer?.ink === proof.peerInk && peer.marker === proof.marker;
}
