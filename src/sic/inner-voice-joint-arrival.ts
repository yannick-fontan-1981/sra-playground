import { goalCoverage, commonGoal } from './composed-questions.ts';
import { simultaneous } from './inner-voice-windows.ts';
import { viableSuffix } from './inner-voice-viability.ts';
import type { Coherence } from './coherence-library.ts';

type Contribution = Parameters<typeof commonGoal>[2][number];
type Times = readonly (number | null)[];
export function jointArrival(
  source: string,
  goal: string,
  parts: readonly Contribution[],
  withdraw?: Coherence,
) {
  const joint = commonGoal(source, goal, parts).filter((q) => q.id !== withdraw);
  const scope = goalCoverage(
    source,
    goal,
    parts.map((p) => p.criterion),
    joint,
  );
  const complete = scope.common && scope.complementary && scope.variable;
  return { source, goal, joint, scope, complete, count: parts.length };
}
export type Group = ReturnType<typeof jointArrival>;

export type Alignment = {
  at: number;
  current: number[];
  steps: { input: string; times: number[] }[];
  expanded: number;
};
// The caller supplies independent, single-use changes and comparable arrivals.
// Search the subsets in cost order. The final command is reserved for the test.
// Projected steps are never interpreted as a witnessed animation or a score.
export function alignGroup(
  group: Group,
  inputs: readonly string[],
  predict: (changes: readonly string[]) => Times,
  remaining: number,
  interrupted = () => false,
  limit = 4096,
): Alignment | undefined {
  if (
    !group.complete ||
    !Number.isSafeInteger(remaining) ||
    remaining < 1 ||
    !inputs.every(Boolean) ||
    new Set(inputs).size !== inputs.length ||
    !Number.isSafeInteger(limit) ||
    limit < 1
  )
    return;
  const cache = new Map<string, number[] | null>();
  const key = (picked: string[]) => JSON.stringify([...picked].sort());
  function times(picked: string[]) {
    const k = key(picked);
    if (!cache.has(k)) {
      const t = predict(picked);
      cache.set(
        k,
        t.length === group.count &&
          t.every((v): v is number => v !== null && Number.isSafeInteger(v) && v > 0)
          ? [...t]
          : null,
      );
    }
    return cache.get(k);
  }
  const current = times([]);
  if (!current || interrupted()) return;
  const model = viableSuffix<string[], string>(
    [],
    {
      key,
      rank: (picked) => {
        const t = times(picked);
        return t ? Math.max(...t) - Math.min(...t) : Infinity;
      },
      goal: (picked) => simultaneous(times(picked) ?? [null]).status === 'ready',
      expand: function* (picked) {
        if (interrupted()) return;
        for (const input of inputs)
          if (!picked.includes(input)) yield { after: [...picked, input], command: input, cost: 1 };
      },
    },
    { gestures: Math.min(inputs.length, remaining - 1), nodes: limit, width: limit },
  );
  if (interrupted() || model.status !== 'witness') return;
  const steps = model.path.map((step) => ({ input: step.command, times: times(step.after)! }));
  const meeting = simultaneous(steps.at(-1)?.times ?? current);
  if (meeting.status === 'ready') return { current, at: meeting.at, steps, expanded: model.expanded };
}
