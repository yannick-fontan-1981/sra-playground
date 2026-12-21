// Keep associations tentative across a break. Area checks generate hypotheses,
// never establish identity. No linking across ambiguous signatures.
import { MotionTree } from './motion-tree.mjs';
const touches = (a, b) => a.bbox.every((x, i) => (i < 2 ? x <= b.bbox[i + 2] + 1 : x + 1 >= b.bbox[i - 2]));
export function alternatives(before, after) {
  const a = new MotionTree(before),
    b = new MotionTree(after);
  if (a.ambiguous.length || b.ambiguous.length) return ['ambiguous'];
  const old = [...a.tracks].filter(([k]) => !b.tracks.has(k)).map(([, p]) => p);
  const fresh = [...b.tracks].filter(([k]) => !a.tracks.has(k)).map(([, p]) => p);
  const options = [];
  if (!old.length && !fresh.length) {
    for (const [k, t] of a.tracks) {
      const u = b.tracks.get(k);
      if (t.bbox.some((v, i) => v !== u.bbox[i])) options.push('translation');
    }
    return [...new Set(options)];
  }
  if (!fresh.length) return ['hidden', 'removed'];
  if (!old.length) return ['returned', 'created'];
  const unique = (list) => new Set(list.map((p) => p.color)).size === 1;
  if (
    unique([...old, ...fresh]) &&
    old.every((p) => fresh.some((q) => touches(p, q))) &&
    fresh.every((p) => old.some((q) => touches(q, p)))
  ) {
    const area = (parts) => parts.reduce((s, p) => s + p.area, 0);
    if (old.length === 1 && fresh.length > 1 && area(fresh) <= area(old)) options.push('split');
    if (fresh.length === 1 && old.length > 1 && area(fresh) >= area(old)) options.push('merge');
    if (old.length === 1 && fresh.length === 1 && area(old) === area(fresh)) options.push('deformation');
  }
  return [...options, 'replacement'];
}
