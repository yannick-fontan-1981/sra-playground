import { discriminatingTests } from './coherence-probe.ts';
import { review } from './inner-voice-common.ts';

// Coordinates describe observable settings or effects, not positions on a template.
// One isolated intervention supports a trial, never a universal independence claim.
export type Intervention = {
  before: string;
  after: string;
  command: string;
  axis: number;
  from: number[];
  to: number[];
};
export function observeIntervention(
  before: string,
  after: string,
  command: string,
  from: number[],
  to: number[],
): Intervention | undefined {
  if (
    !before ||
    !after ||
    before === after ||
    !command ||
    from.length !== to.length ||
    from.length < 2 ||
    ![...from, ...to].every(Number.isFinite)
  )
    return;
  const changed = to.flatMap((v, i) => (v === from[i] ? [] : [i]));
  if (changed.length !== 1) return;
  return { before, after, command, from: from.slice(), to: to.slice(), axis: changed[0]! };
}

// In a regular sequence, transfer a measured input-to-effect displacement.
// The new pair must have the same initial roles. The projection only proposes
// an experiment. Neither cyclic order nor a law of motion is assumed.
export function projectIntervention(fact: Intervention, input: number, target: number) {
  const { before, after, command, from, to, axis } = fact;
  const inside = (i: number) => Number.isInteger(i) && i >= 0 && i < from.length;
  if (!inside(input) || !inside(target) || !inside(axis) || target === axis ||
      observeIntervention(before, after, command, from, to)?.axis !== axis) return;
  const offset = axis - input;
  const nextInput = target - offset;
  if (!inside(nextInput) || to[target] !== from[axis] || to[nextInput] !== from[input]) return;
  return { input, effect: axis, offset, nextInput, target };
}
export type InterventionProjection = NonNullable<ReturnType<typeof projectIntervention>>;

// Is the protected coordinate still present after the proposed edit?
// The caller must independently check that the intended edit itself happened.
export function testPersistence(
  fact: Intervention | undefined,
  ref: string,
  current: number[],
  action: string,
  protect: number,
) {
  if (!fact || !action || !Number.isInteger(protect) || protect < 0 || protect >= current.length) return;
  const test = discriminatingTests(
    [action],
    [
      { action, model: 'selective', outcome: 'stable' },
      { action, model: 'coupled', outcome: 'changed' },
    ],
    ref,
  )[0];
  if (!test) return;
  const audited = review({
    goal: 'selective',
    boundary: true,
    handled: false,
    premises: {
      isolated: fact.axis === observeIntervention(fact.before, fact.after, fact.command, fact.from, fact.to)?.axis,
      current:
        fact.after === ref && current.length === fact.to.length && current.every((v, i) => v === fact.to[i]),
    },
    claims: [
      {
        id: 'selective',
        needs: ['isolated', 'current'],
        tested: true,
        witness: fact.from.some((v, i) => v === fact.to[i]),
      },
    ],
  });
  if (!audited.propose.keep.includes('selective')) return;
  return { ...test, fact, protect, retained: current[protect]!, relations: ['C13'] as const };
}
export type PersistenceTest = NonNullable<ReturnType<typeof testPersistence>>;
export function assessPersistence(trial: PersistenceTest, actual: number[] | undefined, edited: boolean) {
  const verdict = review({
    goal: 'selective',
    boundary: true,
    handled: false,
    premises: {
      edited,
      visible: !!actual && actual.length === trial.fact.to.length && actual.every(Number.isFinite),
    },
    claims: trial.predictions.map((p) => ({
      id: p.model,
      needs: ['edited', 'visible'],
      tested: true,
      witness: (actual?.[trial.protect] === trial.retained) === (p.outcome === 'stable'),
    })),
  });
  return verdict.verdicts;
}
