import type { NativeBox, NativeRows } from './v6-native-types.ts';

export function encloseReturnRegions(first: NativeBox, others: readonly NativeBox[]): NativeBox {
  return others.reduce<NativeBox>((box, next) => [
    Math.min(box[0], next[0]), Math.min(box[1], next[1]),
    Math.max(box[2], next[2]), Math.max(box[3], next[3]),
  ], first);
}

export function cropReturn(rows: NativeRows, [left, top, right, bottom]: NativeBox, stride: number): NativeRows {
  const pixels: number[][] = [];
  for (let y = top; y <= bottom; y += stride) {
    const row: number[] = [];
    for (let x = left; x <= right; x += stride) row.push(rows[y]![x]!);
    pixels.push(row);
  }
  return pixels;
}

export function previewStride([left, top, right, bottom]: NativeBox, maxSide = 20): number {
  return Math.max(1, Math.ceil(Math.max(right - left + 1, bottom - top + 1) / maxSide));
}

export interface ChangedReturnRegion {
  readonly box: NativeBox;
  readonly pixels: number;
  readonly before: NativeRows;
  readonly after: NativeRows;
  readonly stride: number;
}

export function measureChangedRegions(before: NativeRows, after: NativeRows,
  excluded: readonly NativeBox[] = [], window?: NativeBox) {
  const width = before[0]!.length, height = before.length;
  const changed = new Set<number>();
  const [startX, startY, endX, endY] = window ?? [0, 0, width - 1, height - 1];
  for (let y = startY; y <= endY; y++) for (let x = startX; x <= endX; x++) {
    if (excluded.some(([left, top, right, bottom]) => x >= left && x <= right && y >= top && y <= bottom)) continue;
    if (before[y]![x] !== after[y]![x]) changed.add(y * width + x);
  }
  const regions: { box: NativeBox; pixels: number }[] = [];
  const totalPixels = changed.size;
  while (changed.size) {
    const start = changed.values().next().value!;
    const pending = [start];
    changed.delete(start);
    let minX = width, minY = height, maxX = 0, maxY = 0;
    for (let i = 0; i < pending.length; i++) {
      const index = pending[i]!, x = index % width, y = Math.floor(index / width);
      minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]] as const) {
        if (nx >= 0 && nx < width && ny >= 0 && ny < height && changed.delete(ny * width + nx)) pending.push(ny * width + nx);
      }
    }
    regions.push({ box: [minX, minY, maxX, maxY], pixels: pending.length });
  }
  return { totalPixels, regions: regions.sort((a, b) => b.pixels - a.pixels) };
}

export function previewChangedRegions(before: NativeRows, after: NativeRows,
  measured: ReturnType<typeof measureChangedRegions>) {
  const samples: ChangedReturnRegion[] = measured.regions.slice(0, 3).map(({ box, pixels }) => {
    const stride = previewStride(box);
    return { box, pixels, stride, before: cropReturn(before, box, stride), after: cropReturn(after, box, stride) };
  });
  return { totalPixels: measured.totalPixels, regionCount: measured.regions.length, samples };
}

export function describeMeasuredPatch(changes: ReturnType<typeof previewChangedRegions>) {
  const sample = changes.samples[0];
  if (!sample) return undefined;
  const [left, top, right, bottom] = sample.box;
  const location = left === right && top === bottom ? `row ${top + 1}, column ${left + 1}`
    : `between row ${top + 1}, column ${left + 1} and row ${bottom + 1}, column ${right + 1}`;
  const shifts = sample.stride === 1 ? sample.before.flatMap((row, y) => row.flatMap((from, x) => {
    const to = sample.after[y]?.[x];
    return to === undefined || to === from ? [] : [`${from},${to}`];
  })) : [];
  const recolored = shifts.length === sample.pixels && new Set(shifts).size === 1;
  const local = sample.pixels === 1 ? `One pixel changed at ${location}.`
    : `A patch of ${sample.pixels} connected pixels ${recolored ? 'changed from one color to another' : 'changed'} ${location}.`;
  const elsewhere = changes.regionCount - 1;
  return elsewhere > 0 ? `${local} ${elsewhere} other ${elsewhere === 1 ? 'region changed' : 'regions changed'}.` : local;
}

export function changedReturnRegions(before: NativeRows, after: NativeRows, excluded: NativeBox, window?: NativeBox) {
  return previewChangedRegions(before, after, measureChangedRegions(before, after, [excluded], window));
}
