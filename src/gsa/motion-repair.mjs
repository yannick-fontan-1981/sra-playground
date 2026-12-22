import { contact } from './projected-contact.mjs';
import { equal } from './learn-motion.mjs';
import { diff, moves } from './observable-properties.mjs';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { MotionTree } from './motion-tree.mjs';
const center = (p) => [p.bbox[0] + p.bbox[2], p.bbox[1] + p.bbox[3]];
const norm = (v) => Math.max(...v.map(Math.abs));
const translated = (box, v) => box.map((n, k) => n + v[k % 2]);
const distance = (a, b) => Math.max(b[0] - a[2], a[0] - b[2], b[1] - a[3], a[1] - b[3]);

// Only observations made before the attempted command.
export function conditions(frame, tracks, subject, target, u, v) {
  const a = tracks.get(subject),
    b = tracks.get(target);
  if (!a || !b) return null;
  const [x, y, r, s] = a.bbox,
    lim = [
      [-x, -y],
      [frame[0].length - 1 - r, frame.length - 1 - s],
    ];
  const gap = diff(center(b), center(a)),
    step = diff(u, v);
  const next = diff(
    gap,
    step.map((n) => 2 * n),
  );
  const dest = translated(a.bbox, u),
    other = translated(b.bbox, v);
  const sep = distance(dest, other);
  return {
    ...contact(frame, { limits: lim, vectors: { response: u } }),
    edge: u.some((z, k) => z < lim[0][k] || z > lim[1][k]),
    fixedTarget: !moves(v),
    diagonal: step.every(Boolean),
    aligned: gap.includes(0),
    square: r - x === s - y,
    approach: norm(next) < norm(gap),
    touching: distance(a.bbox, b.bbox) <= 1,
    adjacent: sep <= 1,
    overlap: sep <= 0,
    centred: norm(next) <= 1,
    sameInk: a.color === b.color,
    sameArea: a.area === b.area,
    obstacleRole: [...tracks].some(([k, t]) => k !== subject && k !== target && distance(dest, t.bbox) <= 0),
  };
}
export function diagnose(frame, next, subject, target) {
  const tree = new MotionTree(frame);
  const old = tree.tracks;
  tree.forecast({ id: null });
  tree.observe(next);
  const u = tree.tracks.get(subject)?.step,
    v = tree.tracks.get(target)?.step;
  if (u && v) return { actual: diff(u, v), u, v };
  const parts = geometricComponents(next);
  function loss(key) {
    const t = old.get(key);
    if (!t) return 'unbound';
    if (tree.tracks.has(key)) return 'visible';
    if (tree.censored.get(t.id) === 'ambiguous') return 'duplicate';
    if (
      parts.some(
        (p) =>
          p.color !== t.color &&
          p.bbox.every((x, k) => x === t.bbox[k]) &&
          JSON.stringify(t.mask) === JSON.stringify(p.mask),
      )
    )
      return 'recoloured';
    if (parts.some((p) => p.color === t.color && distance(t.bbox, p.bbox) <= 1)) return 'nearbyInk';
    return 'missing';
  }
  return { actual: null, subject: loss(subject), target: loss(target) };
}
export function verdict(expected, actual) {
  if (!actual) return 'lost';
  if (equal(expected, actual)) return 'exact';
  if (!moves(actual)) return 'stalled';
  const [x, y] = expected,
    [a, b] = actual;
  return x * b === a * y && x * a + y * b > 0 ? 'magnitude' : 'direction';
}
