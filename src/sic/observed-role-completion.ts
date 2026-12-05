import type { NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { firstSceneChange } from './completion-evidence.ts';

/** A new level's final raster cannot serve as evidence for the old role's effect. */
export function publicCompletionFrames(before: NativeObservation, after: NativeObservation,
  second: NativeRows, frames: readonly NativeRows[]): readonly NativeRows[] {
  if (after.levels_completed !== before.levels_completed + 1) return [];
  if (before.level_epoch === after.level_epoch && before.level === after.level) return [...frames, second];
  return frames.filter(rows => rows.length !== second.length || rows.some((row, y) => row.length !== second[y]?.length
    || row.some((value, x) => value !== second[y]?.[x])));
}

/** Keep packet indices while excluding frames beyond the old board. */
export function completionAnimationOnOldBoard(before: NativeObservation, after: NativeObservation,
  first: NativeRows, second: NativeRows, frames: readonly NativeRows[]): readonly NativeRows[] {
  const visible = new Set(publicCompletionFrames(before, after, second, frames));
  const boundary = firstSceneChange(first, frames);
  const changedLevel = before.level_epoch !== after.level_epoch || before.level !== after.level;
  const limit = Math.min(changedLevel ? frames.length - 1 : frames.length, boundary < 0 ? frames.length : boundary);
  return frames.map((frame, index) => index < limit && visible.has(frame) ? frame : []);
}

/** Advance a proved role only after its own public effect confirms the boundary. */
export function continueRoleAfterPublicCompletion<T extends { completed: number; evidence?: readonly string[] }>(
  role: T, before: NativeObservation, after: NativeObservation, effectConfirmed: boolean, evidence: readonly string[] = [],
): T | null {
  if (!effectConfirmed || role.completed !== before.levels_completed || after.levels_completed !== before.levels_completed + 1) return null;
  return { ...role, completed: after.levels_completed,
    evidence: [...new Set([...(role.evidence ?? []), ...evidence, before.observation_ref, after.observation_ref])] };
}
