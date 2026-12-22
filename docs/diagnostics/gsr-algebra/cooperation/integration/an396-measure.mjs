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

import { moves } from '../../../../../src/gsa/observable-properties.mjs';
export function tracked(frame, after) {
  const tree = new MotionTree(frame);
  tree.forecast({ id: null });
  tree.observe(after);
  return [...tree.tracks].filter(([, t]) => t.step);
}
export function roles(a, b) {
  const tracks = tracked(a, b),
    moving = tracks.filter(([, t]) => moves(t.step));
  if (moving.length !== 1) return null;
  const fixed = tracks.filter(([, t]) => !moves(t.step)).sort((a, b) => b[1].area - a[1].area);
  return { subject: moving[0][0], anchor: fixed[0]?.[0], control: moving[0][1].step };
}
