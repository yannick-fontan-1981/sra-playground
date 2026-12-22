import { MotionTree } from './motion-tree.mjs';
import { equal } from './learn-motion.mjs';
import { moves } from './observable-properties.mjs';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';

// A change of colour at a fixed footprint does not establish identity.
// Distinct components following the same path remain observationally coupled.
export function effects(frame, next) {
  const tree = new MotionTree(frame);
  const initial = tree.tracks;
  tree.forecast({ id: null });
  tree.observe(next);
  const footprints = new Set(geometricComponents(next).map((p) => JSON.stringify([p.bbox, p.mask])));
  const results = {};
  for (const [key, p] of initial) {
    const v = tree.tracks.get(key)?.step;
    results[key] = v
      ? { v }
      : { lost: footprints.has(JSON.stringify([p.bbox, p.mask])) ? 'recoloured' : 'unbound' };
  }
  return results;
}
export function classify(rows, i, k) {
  const row = rows[i],
    r = row.parts?.[k];
  if (!r) return 'unknown';
  if (!r.v) return r.lost;
  if (!moves(r.v)) return 'still';
  const observed = rows.filter((t) => t.parts?.[k]?.v);
  if (!observed.some((t) => !equal(t.parts[k].v, r.v)))
    return observed.length === rows.length ? 'sharedDrift' : 'unknown';
  const coupled = Object.keys(row.parts).some(
    (h) => k !== h && observed.every((t) => t.parts[h]?.v && equal(t.parts[k].v, t.parts[h].v)),
  );
  if (coupled) return 'coupled';
  return observed.length === rows.length ? 'separable' : 'partial';
}
// Counterfactual local effect around a pointer. Compare the same pixels
// with every other pointer from the same initial frame.
export function localEffect(frame, clicks, i, radius = 1) {
  const t = clicks[i];
  if (!t?.next || clicks.length < 2 || clicks.some((c) => !c.next)) return null;
  const { x, y } = t.c.data;
  let changed = 0,
    exclusive = 0;
  for (let b = Math.max(0, y - radius); b <= Math.min(y + radius, frame.length - 1); b++)
    for (let a = Math.max(0, x - radius); a <= Math.min(x + radius, frame[b].length - 1); a++) {
      if (t.next[b]?.[a] === frame[b][a]) continue;
      changed++;
      if (clicks.every((c, j) => i === j || c.next[b]?.[a] === frame[b][a])) exclusive++;
    }
  return { changed, exclusive };
}
