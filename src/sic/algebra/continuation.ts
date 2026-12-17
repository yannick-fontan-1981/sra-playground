// Predict a continuation only from the two most recent public images.
// The observer owns the receipt, the archive cannot certify its own reply.
import type { NativeRows } from '../../logos-engine/v6-native-observer.ts';
import { inferDisplacement, inferTurn, projectDisplacement, sameImage, type Scene } from './displacement.ts';
import { checkBudget } from './relations.ts';

type FieldRequest = {
  frames: readonly NativeRows[];
  sites: readonly (readonly [number, number])[];
  step: readonly [number, number];
};
export type MotionPrior = {
  translationOnly?: boolean;
  choose: (scene: Scene) => 'rest' | 'slide' | undefined;
  read: (q: FieldRequest) => readonly number[] | undefined;
};
export function proposeContinuation(
  a: NativeRows,
  b: NativeRows,
  input: string,
  receipt: string,
  prior: MotionPrior,
  remaining: number,
) {
  checkBudget(remaining);
  const motion =
    inferDisplacement(a, b, input, receipt) ??
    (prior.translationOnly ? undefined : inferTurn(a, b, input, receipt));
  if (!motion) return { status: 'unresolved', frames: [] } as const;
  let step = motion,
    previous = a,
    current = b;
  const frames: NativeRows[] = [];
  for (let i = 0; i < Math.min(remaining, 16); i++) {
    const scene = projectDisplacement(step, current);
    const move = scene && prior.choose(scene);
    if (!scene || !move) return { status: 'unknown', frames } as const;
    if (move === 'rest') return { status: 'contact', frames } as const;
    const restore = prior.read({
      frames: [previous, current],
      sites: step.patch.map(({ x, y }) => [x, y] as const),
      step: step.offset,
    });
    const forecast = restore && scene.slide(restore);
    if (!forecast || sameImage(current, forecast.frame)) return { status: 'unknown', frames } as const;
    frames.push(forecast.frame);
    step = forecast.motion;
    previous = current;
    current = forecast.frame;
  }
  return { status: 'budget', frames } as const;
}

export function validateContinuation(frames: readonly NativeRows[], observed: readonly NativeRows[]) {
  if (observed.length > frames.length) throw new RangeError('Unexpected receipt');
  const error = observed.findIndex((row, i) => !sameImage(frames[i]!, row));
  if (error !== -1) return { status: 'refuted', step: error } as const;
  return {
    status: observed.length === frames.length ? 'verified' : 'pending',
    step: observed.length,
  } as const;
}
