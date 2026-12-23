import { scene, edits } from './effect-laws.mjs';
import { displaced } from './program-transfer.mjs';
import { MotionTree } from './motion-tree.mjs';
import { objects } from './goal-views.mjs';
// Only public, within-level observations. No coordinate, palette ID,
// command index or game label is included in a transferable response.
export function setting(frame) {
  const s = scene(frame),
    tree = new MotionTree(frame);
  return [
    s.w / s.h,
    s.colors.size,
    tree.tracks.size,
    tree.ambiguous.length,
    Math.max(...[...s.colors.values()].map((c) => c.length)) / s.pixels.length,
  ];
}
export function response(before, after) {
  const a = scene(before),
    b = scene(after);
  if (a.w !== b.w || a.h !== b.h) return null;
  const n = edits(a, b).size;
  const obj = objects(new MotionTree(before), new MotionTree(after));
  return {
    n,
    bits: [
      n > 0,
      displaced(a, b),
      a.colors.size > b.colors.size,
      a.colors.size < b.colors.size,
      obj.approach,
      obj.contact,
      obj.separate,
      obj.align,
      obj.moves,
      obj.joint,
      obj.trackFound,
      obj.trackLost,
      obj.fewer,
      obj.more,
    ].map(Number),
  };
}
export function difference(a, b) {
  if (!a || !b) return null;
  // A direction, not an absolute number of pixels. Ignore near-equal changes.
  const delta = (a.n - b.n) / Math.max(1, a.n + b.n);
  return [...a.bits.map((v, i) => v - b.bits[i]), Math.abs(delta) >= 0.2 ? Math.sign(delta) : 0];
}
export function challenge(predicted, actual) {
  if (!actual || !predicted) return { verdict: 'missing', score: 0 };
  const size = (x) => x.reduce((s, v) => s + Math.abs(v), 0);
  const shared = predicted.reduce((s, v, i) => s + v * actual[i], 0);
  const score = (2 * shared) / Math.max(1, size(predicted) + size(actual));
  const veto = predicted.some((v, i) => v * actual[i] < 0);
  return { score, verdict: veto ? 'opposed' : score >= 0.5 ? 'supported' : 'inconclusive' };
}
