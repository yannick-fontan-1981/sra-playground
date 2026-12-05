import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { cameraRowShift, gravityTileBox, type GravityView } from './reversible-gravity.ts';

type Part = ReturnType<typeof geometricComponents>[number];

function arrivalEvidence(frames: readonly NativeRows[], frame: NativeRows, departure: NativeBox, regions: NativeBox[], reviewEvidence: string) {
  const bounds = encloseReturnRegions(departure, regions);
  const resolutionCompletion = observedCompletionFrame(frames, bounds, rows => rows === frame);
  return resolutionCompletion ? { resolutionCompletion, reviewEvidence } : undefined;
}

export function observeReversibleArrival(view: GravityView, frames: readonly NativeRows[], read: (rows: NativeRows) => GravityView | null) {
  const { exit } = view;
  if (exit === null || exit === view.at) return undefined;
  for (const frame of frames) {
    const returned = read(frame);
    if (!returned || returned.at % returned.width !== exit % view.width) continue;
    const offset = cameraRowShift(view, returned);
    if (offset === null || returned.at + offset * view.width !== exit) continue;
    return arrivalEvidence(frames, frame, view.actor, [gravityTileBox(view, exit), returned.actor],
      'The animation shows the piece reach the exit. Matching terrain aligns the exit across the two views.');
  }
}

export function observeProtectedLanding(departure: NativeBox, target: NativeBox, reachesExit: boolean,
  frames: readonly NativeRows[], readLanding: (rows: NativeRows) => NativeBox | undefined) {
  for (const frame of frames) {
    const landing = readLanding(frame);
    if (!landing) continue;
    return arrivalEvidence(frames, frame, departure, [target, landing], reachesExit
      ? 'The animation shows the piece reach the visible exit after the projected move.'
      : 'The animation shows the piece reach the projected landing. The game confirms completion after that move.');
  }
}

/** Match fixed terrain independently of where the tracked piece lands. */
function wallOffset(before: NativeRows, after: NativeRows, wall: number) {
  if (before.length !== after.length || before[0]?.length !== after[0]?.length) return undefined;
  const height = before.length - 2;
  let best: { offset: number; score: number } | undefined, tied = false;
  for (let offset = -Math.floor(height / 2); offset <= Math.floor(height / 2); offset++) {
    let matching = 0, changed = 0, anchoredRows = 0;
    for (let y = Math.max(0, -offset); y < Math.min(height, height - offset); y++) {
      const old = before[y]!, current = after[y + offset]!;
      let rowAnchors = 0;
      for (let x = 0; x < old.length; x++) {
        const wasWall = old[x] === wall;
        const isWall = current[x] === wall;
        if (wasWall && isWall) rowAnchors++;
        else if (wasWall !== isWall) changed++;
      }
      if (rowAnchors) { matching += rowAnchors; anchoredRows++; }
    }
    if (anchoredRows < 3 || matching < 16 || changed > matching * 0.02) continue;
    const score = matching - 5 * changed;
    if (!best || score > best.score) { best = { offset, score }; tied = false; }
    else if (score === best.score) tied = true;
  }
  return tied ? undefined : best?.offset;
}

export function observeExcavatedArrival(before: NativeRows, frames: readonly NativeRows[], actor: Part, marker: NativeBox, wall: number) {
  const centerX = Math.floor((marker[0] + marker[2]) / 2), centerY = Math.floor((marker[1] + marker[3]) / 2);
  const coversMarker = ([left, top, right, bottom]: NativeBox, y: number) => left <= centerX && centerX <= right && top <= y && y <= bottom;
  if (coversMarker(actor.bbox, centerY)) return undefined;
  for (const frame of frames) {
    const candidates = geometricComponents(frame).filter(part => part.color === actor.color && part.area === actor.area
      && part.mask.length === actor.mask.length && part.mask.every(([x, y], index) => x === actor.mask[index]![0] && y === actor.mask[index]![1]));
    if (candidates.length !== 1) continue;
    const [candidate] = candidates;
    if (candidate!.bbox[0] > centerX || candidate!.bbox[2] < centerX) continue;
    const offset = wallOffset(before, frame, wall);
    if (offset === undefined || !coversMarker(candidate!.bbox, centerY + offset)) continue;
    return arrivalEvidence(frames, frame, actor.bbox, [marker, candidate!.bbox],
      'The animation shows the controlled piece reach the marked position. The fixed walls locate that position in the returned view.');
  }
}
