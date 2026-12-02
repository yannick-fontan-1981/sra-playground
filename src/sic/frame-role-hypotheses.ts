import type { GameEnginePerceptions } from '../runtime/browser-games.ts';
import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';

interface Motif {
  readonly position: NativePoint;
  readonly pixels: NativeRows;
  readonly colors: ReadonlySet<number>;
  count: number;
}

interface ColorEvidence { readonly color: number; readonly count: number }

export interface FrameRoleHypotheses {
  readonly floor: ColorEvidence | undefined;
  readonly wall: ColorEvidence | undefined;
  readonly objects: readonly Motif[];
  readonly selectable: readonly Motif[];
  readonly cursor: { readonly motif: Motif; readonly highlight: number } | undefined;
}

function tally(counts: Map<number, number>, color: number, count: number): void {
  counts.set(color, (counts.get(color) ?? 0) + count);
}

function uniqueLeader(counts: ReadonlyMap<number, number>): ColorEvidence | undefined {
  const [first, second] = [...counts].sort((a, b) => b[1] - a[1]);
  if (first && (!second || first[1] > second[1])) return { color: first[0], count: first[1] };
}

function lightness(hex: string | undefined): number {
  if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) return -1;
  const value = Number.parseInt(hex.slice(1), 16);
  return 0.2126 * (value >> 16) + 0.7152 * ((value >> 8) & 255) + 0.0722 * (value & 255);
}

/** One settled frame provides visual cues only. Roles and capabilities require command returns. */
export function proposeFrameRoles(frame: NativeRows, palette: readonly string[], grid: GameEnginePerceptions['grid']): FrameRoleHypotheses | null {
  if (!grid) return null;
  const { columns, rows, cellWidthPx: width, cellHeightPx: height, originXPx: x, originYPx: y } = grid;
  if (![columns, rows, width, height].every(n => Number.isInteger(n) && n > 0)
    || ![x, y].every(n => Number.isInteger(n) && n >= 0)
    || y + rows * height > frame.length
    || !frame.slice(y, y + rows * height).every(row => x + columns * width <= row.length)) return null;

  const motifs = new Map<string, Motif>();
  const uniform = new Map<number, number>(), border = new Map<number, number>();
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const left = x + column * width, top = y + row * height;
      const pixels = frame.slice(top, top + height).map(line => line.slice(left, left + width));
      const samples = pixels.flat();
      const key = samples.join(',');
      const previous = motifs.get(key);
      const motif: Motif = previous ?? { position: [left, top], pixels, colors: new Set(samples), count: 0 };
      motif.count++;
      motifs.set(key, motif);
      if (motif.colors.size === 1) {
        const color = pixels[0]![0]!;
        tally(uniform, color, 1);
        if (row === 0 || column === 0 || row === rows - 1 || column === columns - 1) tally(border, color, 1);
      }
    }
  }
  const leadingBorder = uniqueLeader(border);
  const borderLength = columns * rows - Math.max(0, columns - 2) * Math.max(0, rows - 2);
  const wall = leadingBorder && uniform.size > 1 && leadingBorder.count > borderLength / 2 ? leadingBorder : undefined;
  const objects = [...motifs.values()].filter(motif => motif.colors.size > 1);
  const supporting = new Map<number, number>();
  for (const motif of objects) {
    for (const color of motif.colors) {
      if (color !== wall?.color && uniform.has(color)) tally(supporting, color, motif.count);
    }
  }
  const floor = uniqueLeader(supporting);
  if (!floor) return { floor, wall, objects, selectable: [], cursor: undefined };

  const silhouettes = new Map<string, Motif[]>();
  for (const motif of objects) {
    if (motif.count !== 1 || !motif.colors.has(floor.color)) continue;
    const mask = motif.pixels.flat().map(color => Number(color !== floor.color)).join('');
    const matching = silhouettes.get(mask) ?? [];
    matching.push(motif);
    silhouettes.set(mask, matching);
  }
  const selectable = [...silhouettes.values()].filter(matching => matching.length > 1).flat();
  const highlights = selectable.flatMap(motif => [...motif.colors].filter(color => color !== floor.color)
    .map(highlight => ({ motif, highlight, brightness: lightness(palette[highlight]) })));
  const [brightest, runnerUp] = highlights.sort((a, b) => b.brightness - a.brightness);
  const cursor = brightest && runnerUp && brightest.brightness > runnerUp.brightness
    && brightest.brightness > lightness(palette[floor.color]) ? brightest : undefined;
  return { floor, wall, objects, selectable, cursor };
}
