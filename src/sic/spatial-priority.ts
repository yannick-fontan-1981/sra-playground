import type { NativePoint } from '../logos-engine/v6-native-types.ts';

export type SpatialFocus = { origins: readonly NativePoint[]; size: number };

/** Compare distances to the centroid of equally sized visible squares.
 * Twice the coordinates keep half-pixel centres exact. An equal score
 * carries no preference. Proximity alone predicts no effect. */
export function spatialPriority({ origins, size }: SpatialFocus) {
  const n = origins.length;
  const centre = (axis: 0 | 1) => origins.reduce((sum, p) => sum + 2 * p[axis] + size - 1, 0);
  const sx = centre(0), sy = centre(1);
  const score = ([x, y]: NativePoint) => (2 * n * x - sx) ** 2 + (2 * n * y - sy) ** 2;
  return (a: NativePoint, b: NativePoint) => score(a) - score(b);
}
