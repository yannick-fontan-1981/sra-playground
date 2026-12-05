import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame } from './completion-evidence.ts';

/** Bind the final jump to the original scene and to the projected position of the remaining piece. */
export function observeFinalReduction(first: NativeRows, frames: readonly NativeRows[],
  source: NativeBox, middle: NativeBox, landing: NativeBox, ink: number, matches: (rows: NativeRows) => boolean,
  { landingInk = ink, core, allowPartial }: { landingInk?: number; core?: readonly NativePoint[]; allowPartial?: boolean } = {}) {
  const bounds = encloseReturnRegions(landing, [source, middle]);
  const [left, top, right, bottom] = bounds;
  if (left < 0 || top < 0 || right >= (first[0]?.length ?? 0) || bottom >= first.length) return undefined;
  const sourceMask = first.slice(source[1], source[3] + 1).map(row => row.slice(source[0], source[2] + 1).map(value => value === ink));
  if (!sourceMask.some(row => row.includes(true))) return undefined;
  if (core && (!core.length || !core.every(([x, y]) => sourceMask[y]?.[x]))) return undefined;
  function localLanding(rows: NativeRows) {
    const silhouetteMatches = core ? core.every(([x, y]) => rows[landing[1] + y]?.[landing[0] + x] === landingInk)
      : sourceMask.every((row, y) => row.every((occupied, x) => (rows[landing[1] + y]?.[landing[0] + x] === landingInk) === occupied));
    if (!silhouetteMatches) return false;
    let anchors = 0, stable = 0;
    for (const [y, row] of first.entries()) for (const [x, color] of row.entries()) {
      if (x >= left && x <= right && y >= top && y <= bottom) continue;
      anchors++;
      if (rows[y]?.[x] === color) stable++;
    }
    return anchors > 0 && stable >= anchors * 0.95;
  }
  const proof = observedCompletionFrame(frames, bounds, rows => localLanding(rows) && matches(rows));
  if (proof) return { resolutionCompletion: proof,
    reviewEvidence: 'The winning animation shows the jumping piece on the predicted square. The piece it crossed is gone, leaving one piece in the group.' };
  if (!allowPartial || core) return undefined;
  const containsInk = (rows: NativeRows, [l, t, r, b]: NativeBox, color: number) =>
    rows.slice(t, b + 1).some(row => row.slice(l, r + 1).includes(color));
  if (!containsInk(first, middle, ink) || containsInk(first, landing, landingInk)) return undefined;
  const partial = observedCompletionFrame(frames, bounds, rows => localLanding(rows)
    && !containsInk(rows, source, ink) && !containsInk(rows, middle, ink));
  return partial ? { resolutionCompletion: { ...partial, effectOnly: true as const },
    reviewEvidence: 'The animation shows a piece with the jumping piece’s outline on the predicted square. The source and crossed squares no longer show either piece. The total number of pieces remaining on the board stays open.' } : undefined;
}
