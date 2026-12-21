import { impulse } from '../../../../../src/gsa/delayed-vector.mjs';
import { hash } from './an313-receipts.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
export const movement = (before, after) => {
  const tree = new MotionTree(before);
  tree.forecast({ id: null });
  tree.observe(after);
  return [...tree.tracks.values()].filter((t) => t.step?.some(Boolean)).map((t) => t.step);
};
export const measure = (a, b) => impulse(movement(a, b), hash(a) === hash(b));
export const packet = (b) => [b.frame, b.frames, b.level, b.levelsCompleted, b.state, b.availableActionIds];
