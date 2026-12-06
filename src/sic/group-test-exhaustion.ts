import type { NativeObservation } from '../logos-engine/v6-native-types.ts';

export const groupTestsExhausted = 'group_tests_exhausted';

/** Publish an exhausted list of tests without claiming the hypothesis was disproved. */
export function exhaustedGroupTests(observation: NativeObservation, attempts: number, candidates: number,
  lastAttemptRef: string | null | undefined) {
  return attempts > 0 && candidates > 0 && lastAttemptRef ? {
    reason: groupTestsExhausted, observation_ref: observation.observation_ref, level_epoch: observation.level_epoch,
    frame_hash: observation.frame_hash, release_authority: false, attempts, candidates, lastAttemptRef,
  } : null;
}
