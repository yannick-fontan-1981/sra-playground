import { attributeMark } from './inner-voice-ownership.ts';
import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';

export type ClickRegionEvidence = {
  readonly point: NativePoint;
  readonly family: string;
  readonly beforeRef: string;
  readonly afterRef: string;
  readonly levelEpoch: number;
  readonly before: readonly (number | null)[];
  readonly after: readonly (number | null)[];
};

export type ClickMarkerEvidence = Omit<ClickRegionEvidence, 'before' | 'after'> & {
  readonly marker: NativePoint;
  readonly value: number;
};

export type ClickRegionChanges = Omit<ClickRegionEvidence, 'before' | 'after'> & {
  readonly changed: readonly boolean[];
  readonly beforeUniform: readonly (number | null)[];
  readonly predictionContradicted?: true;
};

export function regionChanged(before: NativeRows, after: NativeRows, [left, top, right, bottom]: NativeBox) {
  for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
    if (before[y]?.[x] !== after[y]?.[x]) return true;
  }
  return false;
}

export function singleChangedPoint(before: NativeRows, after: NativeRows): NativePoint | null {
  let point: NativePoint | null = null;
  for (let y = 0; y < after.length; y++) for (let x = 0; x < after[y]!.length; x++) {
    if (before[y]?.[x] === after[y]![x]) continue;
    if (point) return null;
    point = [x, y];
  }
  return point;
}

export function markerDisplacement(
  before: NativeRows,
  after: NativeRows,
  [x, y]: NativePoint,
  [dx, dy]: NativePoint,
  limit: number,
  refs = { before: 'before', after: 'after' },
): NativePoint | null {
  const value = before[y]?.[x];
  if (value === undefined || !(dx || dy) || !Number.isSafeInteger(limit) || limit < 1) return null;
  const site = (a: number, b: number) => a + ',' + b;
  const reading = (a: number, b: number) => ({
    site: site(a, b),
    sign: after[b]?.[a] === undefined ? null : String(after[b]![a]),
  });
  const inspected = [reading(x, y)];
  const candidates = new Map<string, NativePoint>();
  for (let step = 1; step <= limit; step++) {
    const a = x + step * dx,
      b = y + step * dy;
    // Only an actual appearance can attest motion. A pre-existing mark
    // along the same ray supplies no evidence of a new arrival.
    if (before[b]?.[a] === undefined || before[b]?.[a] === value) continue;
    candidates.set(site(a, b), [a - x, b - y]);
    inspected.push(reading(a, b));
  }
  const result = attributeMark({ ...refs, initial: { site: site(x, y), sign: String(value) }, inspected });
  return result?.status === 'relocated' ? (candidates.get(result.site) ?? null) : null;
}

export function solidRegionValue(rows: NativeRows, [left, top, right, bottom]: NativeBox) {
  const value = rows[top]?.[left];
  if (value === undefined) return null;
  for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
    if (rows[y]?.[x] !== value) return null;
  }
  return value;
}
