import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { reflectedOutline } from './inner-voice-ownership.ts';
import { expectationFor } from './expected-coherences.ts';

type Outline = { bbox: NativeBox; mask: readonly NativePoint[] };
type Region = { evidence: string; bounds: NativeBox; pixels: NativeRows };

// One sample of the empty background may cover only the region a
// transferred object changed. It does not determine the size of its frame.
export function recognizeEnclosure(
  sample: Region,
  source: string,
  rows: NativeRows,
  entities: readonly Outline[],
) {
  const [a, b, c, d] = sample.bounds;
  if (
    !sample.evidence ||
    !source ||
    sample.evidence === source ||
    !sample.pixels.length ||
    a > c ||
    b > d ||
    sample.pixels.length !== d - b + 1 ||
    sample.pixels.some(
      (row, y) => row.length !== c - a + 1 || row.some((ink, x) => rows[b + y]?.[a + x] !== ink),
    )
  )
    return;
  const mark = JSON.stringify(sample.pixels);
  if (
    !expectationFor(
      'C01',
      source,
      ['marque', JSON.stringify([sample.evidence, sample.bounds]), mark],
      ['marque', JSON.stringify([source, sample.bounds]), mark],
    )
  )
    return;
  const possible = entities.filter(({ bbox: [l, t, r, u], mask }) => {
    const dx = r - l,
      dy = u - t;
    if (
      l > a ||
      t > b ||
      r < c ||
      u < d ||
      l < 0 ||
      t < 0 ||
      rows[u]?.[r] === undefined ||
      dx < 2 ||
      dy < 2 ||
      mask.length !== 2 * (dx + dy)
    )
      return false;
    const ink = rows[t]?.[l];
    if (
      ink === undefined ||
      mask.some(
        ([x, y]) =>
          x < 0 ||
          y < 0 ||
          x > dx ||
          y > dy ||
          (x !== 0 && x !== dx && y !== 0 && y !== dy) ||
          rows[t + y]?.[l + x] !== ink,
      )
    )
      return false;
    // Double the coordinates so rectangles with an even side have
    // integral axes too. A complete perimeter must reflect on both axes.
    return !!reflectedOutline(
      source,
      [dx, dy],
      mask.map(([x, y]) => [x * 2, y * 2]),
    );
  });
  if (possible.length !== 1) return;
  return { before: sample.evidence, source, sample: sample.bounds, bounds: possible[0]!.bbox };
}
