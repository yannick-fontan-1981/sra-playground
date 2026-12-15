import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions, measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';

export function measureLabeledSequenceProgress(first: NativeRows, returned: NativeRows, query: NativeBox | null,
  labels: readonly number[], submitted: number) {
  if (!first[0]?.length || first.length !== returned.length || first.some((row, y) => row.length !== returned[y]?.length)) return;
  const { regions } = measureChangedRegions(first, returned, query ? [query] : []);
  if (regions.length !== 1) return;
  const { box, pixels } = regions[0]!;
  const [left, top, right, bottom] = box;
  const neutral = first[top]![left]!;
  const width = right - left + 1, height = bottom - top + 1;
  if (!labels.includes(submitted) || labels.includes(neutral) || pixels !== width * height) return;
  for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
    if (first[y]![x] !== neutral || returned[y]![x] !== submitted) return;
  }
  const slots = geometricComponents(first).filter(({ bbox: [l, t, r, b], color, rectangular }) => rectangular
    && r - l + 1 === width && b - t + 1 === height && (color === neutral || labels.includes(color)));
  const lines = [0, 1].flatMap(axis => {
    const fixed = 1 - axis;
    const line = slots.filter(slot => slot.bbox[fixed] === box[fixed])
      .sort((a, b) => a.bbox[axis]! - b.bbox[axis]!);
    const index = line.findIndex(slot => slot.bbox[axis] === box[axis]);
    if (index < 0 || line.length < 3) return [];
    const pitch = line[1]!.bbox[axis]! - line[0]!.bbox[axis]!;
    if (line.some((slot, i) => slot.bbox[axis] !== line[0]!.bbox[axis]! + i * pitch)) return [];
    const count = line.filter(slot => slot.color !== neutral).length;
    const fromStart = index === count && line.every((slot, i) => (slot.color !== neutral) === (i < count));
    const fromEnd = index === line.length - 1 - count
      && line.every((slot, i) => (slot.color !== neutral) === (i >= line.length - count));
    return fromStart || fromEnd ? [{ slots: line.map(slot => slot.bbox), filled: count + 1 }] : [];
  });
  if (lines.length !== 1) return;
  const { slots: line, filled } = lines[0]!;
  return { bounds: encloseReturnRegions(line[0]!, line.slice(1)), marks: line.length, filled };
}
