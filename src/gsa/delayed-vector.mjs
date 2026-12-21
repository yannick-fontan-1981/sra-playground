import { vector } from './vector-laws.mjs';
import { add, diff } from './observable-properties.mjs';
import { equal } from './learn-motion.mjs';

// Fit y = b + T(x), where x and y are displacements in the same visible frame.
// No implicit zero for a failed identity association.
export function impulse(steps, unchanged) {
  if (unchanged && !steps.length) return [0, 0];
  return steps.length === 1 ? steps[0] : null;
}
const transform = (op, v) => vector(op, { vectors: { response: v } });
export function effects(examples) {
  if (examples.length < 2 || examples.some((t) => !t.x || !t.y)) return [];
  const candidates = [
    'response',
    ...['neg', 'left', 'right', 'flipX', 'flipY', 'unit'].map((op) => [op, 'response']),
  ];
  return candidates.flatMap((op) => {
    const offsets = examples.map((e) => diff(e.y, transform(op, e.x)));
    if (!offsets.every((b) => equal(b, offsets[0]))) return [];
    return [{ op, offset: offsets[0] }];
  });
}
export const forecastEffect = (law, v) => v && add(law.offset, transform(law.op, v));
