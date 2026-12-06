import type { NativeBox, NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { describeMeasuredPatch, encloseReturnRegions, measureChangedRegions, previewChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { firstSceneChange } from './completion-evidence.ts';
import { unchangedOutside } from './plan-step.ts';

type CompletionBoundary = Pick<NativeObservation, 'level_epoch' | 'levels_completed'> & { level?: number };

/** A new level's final raster cannot serve as evidence for the old role's effect. */
export function publicCompletionFrames(before: CompletionBoundary, after: CompletionBoundary,
  second: NativeRows, frames: readonly NativeRows[]): readonly NativeRows[] {
  if (after.levels_completed !== before.levels_completed + 1) return [];
  if (before.level_epoch === after.level_epoch && before.level === after.level) return [...frames, second];
  return frames.filter(rows => rows.length !== second.length || rows.some((row, y) => row.length !== second[y]?.length
    || row.some((value, x) => value !== second[y]?.[x])));
}

/** Keep packet indices while excluding frames beyond the old board. */
export function completionAnimationOnOldBoard(before: CompletionBoundary, after: CompletionBoundary,
  first: NativeRows, second: NativeRows, frames: readonly NativeRows[]): readonly NativeRows[] {
  const visible = new Set(publicCompletionFrames(before, after, second, frames));
  const boundary = firstSceneChange(first, frames);
  const changedLevel = before.level_epoch !== after.level_epoch || before.level !== after.level;
  const limit = Math.min(changedLevel ? frames.length - 1 : frames.length, boundary < 0 ? frames.length : boundary);
  return frames.map((frame, index) => index < limit && visible.has(frame) ? frame : []);
}

/** Show a local reaction without inferring a landing or victory condition from it. */
export function observeScopedWinningReaction(before: CompletionBoundary, after: CompletionBoundary, first: NativeRows,
  second: NativeRows, frames: readonly NativeRows[], areas: readonly [NativeBox, ...NativeBox[]], anchors = areas) {
  if (!first[0]?.length) return undefined;
  const oldBoard = completionAnimationOnOldBoard(before, after, first, second, frames);
  for (let frameIndex = oldBoard.length - 1; frameIndex >= 0; frameIndex--) {
    const frame = oldBoard[frameIndex]!;
    if (!frame.length || !unchangedOutside(first, frame, areas)) continue;
    const changes = measureChangedRegions(first, frame);
    if (!changes.regions.some(({ box: [l, t, r, b] }) => anchors.some(([x, y, right, bottom]) =>
      l <= right && x <= r && t <= bottom && y <= b))) continue;
    const detail = describeMeasuredPatch(previewChangedRegions(first, frame, changes));
    if (!detail) continue;
    const [left, top, right, bottom] = encloseReturnRegions(areas[0], changes.regions.map(change => change.box));
    const bounds: NativeBox = [Math.max(0, left), Math.max(0, top), Math.min(first[0].length - 1, right), Math.min(first.length - 1, bottom)];
    return { resolutionCompletion: { frameIndex, bounds, effectOnly: true as const }, detail };
  }
  return undefined;
}

/** Preserve visible landmarks while measuring a reaction in a particular area of the old board. */
export function observeAnchoredWinningReaction(before: CompletionBoundary, after: CompletionBoundary, first: NativeRows,
  second: NativeRows, frames: readonly NativeRows[], focus: NativeBox, preserved: readonly [NativeBox, ...NativeBox[]]) {
  const bounds = encloseReturnRegions(focus, preserved);
  if (bounds[0] < 0 || bounds[1] < 0 || bounds[2] >= (first[0]?.length ?? 0) || bounds[3] >= first.length) return undefined;
  const oldBoard = completionAnimationOnOldBoard(before, after, first, second, frames);
  for (let frameIndex = oldBoard.length - 1; frameIndex >= 0; frameIndex--) {
    const frame = oldBoard[frameIndex]!;
    if (!frame.length || preserved.some(box => measureChangedRegions(first, frame, [], box).totalPixels)) continue;
    const pixels = measureChangedRegions(first, frame, [], focus).totalPixels;
    if (pixels) return { resolutionCompletion: { frameIndex, bounds, effectOnly: true as const }, pixels };
  }
  return undefined;
}

/** Advance a proved role only after its own public effect confirms the boundary. */
export function continueRoleAfterPublicCompletion<T extends { completed: number; evidence?: readonly string[] }>(
  role: T, before: NativeObservation, after: NativeObservation, effectConfirmed: boolean, evidence: readonly string[] = [],
): T | null {
  if (!effectConfirmed || role.completed !== before.levels_completed || after.levels_completed !== before.levels_completed + 1) return null;
  return { ...role, completed: after.levels_completed,
    evidence: [...new Set([...(role.evidence ?? []), ...evidence, before.observation_ref, after.observation_ref])] };
}
