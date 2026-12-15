import type { NativeObservation } from '../logos-engine/v6-native-types.ts';
import { oppositeDirection } from './observed-command-frontier.ts';
import {
  checkRestoration,
  checkWitness,
  oppositeTest,
  mayUseTest,
  type Restoration,
  type ReadyTest,
} from './inner-voice-restoration.ts';

type View = Pick<
  NativeObservation,
  'observation_ref' | 'frame_hash' | 'level_epoch' | 'available_action_refs'
>;
export const frameConditions = (o: View) => ({
  frame: o.frame_hash || null,
  controls: [...o.available_action_refs].sort().join(',') || null,
});
export type ReturnMemory = {
  proposal?: Restoration;
  ready?: ReadyTest;
  check?: ReturnType<typeof checkRestoration>;
  receipt?: ReturnType<typeof checkWitness>;
};

// The two windows may overlap: when A,B,A are played the second A
// can test the first A and be a possible reversal of B at the same time.
export function observeRestoration(
  prior: ReturnMemory | undefined,
  b: View,
  input: string,
  a: View,
): ReturnMemory | undefined {
  if (b.level_epoch !== a.level_epoch) return;
  const back = oppositeDirection[input];
  const source = b.observation_ref,
    after = a.observation_ref;
  if (!source || !after || source === after) return;
  const changed = back && b.frame_hash && a.frame_hash && b.frame_hash !== a.frame_hash;
  if (!changed && !prior?.proposal && !prior?.ready) return;
  const plan = prior?.proposal,
    ready = prior?.ready;
  const check =
    plan && plan.source === source && plan.action === input
      ? checkRestoration(
          plan,
          source,
          input,
          after,
          frameConditions(a),
          a.available_action_refs.includes(plan.witness),
        )
      : undefined;
  const receipt =
    ready && mayUseTest(ready, source, frameConditions(b), b.available_action_refs)
      ? checkWitness(ready, source, input, after, frameConditions(a))
      : undefined;
  const proposal = changed
    ? oppositeTest(
        source,
        after,
        input,
        back,
        a.available_action_refs,
        frameConditions(b),
        frameConditions(a),
      )
    : undefined;
  if (!proposal && !check && !receipt) return;
  return {
    ...(proposal ? { proposal } : {}),
    ...(check ? { check } : {}),
    ...(receipt ? { receipt } : {}),
    ...(check?.status === 'ready' && plan ? { ready: { at: after, plan } } : {}),
  };
}
