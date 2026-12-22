import { scene } from './effect-laws.mjs';
import { displacement } from './intervention-effects.mjs';

// An equality pattern is invariant to renaming colours. A first-only effect
// survives *either* continuation. A sequence-specific output requires both
// choices and cannot be recovered by reversing them.
export function dependency([aa, ab, ba, bb]) {
  if (aa === ab && ab === ba && ba === bb) return 'constant';
  if (aa === ab && ba === bb) return 'first';
  if (aa === ba && ab === bb) return 'second';
  if (ab !== aa && ab !== bb && ab !== ba) return 'sequence';
  return 'interaction';
}
export function identify(frames) {
  const four = frames.map(scene);
  const groups = { first: new Map(), second: new Map(), sequence: new Map(), interaction: new Map() };
  for (let k = 0; k < four[0].pixels.length; k++) {
    const values = four.map((s) => s.pixels[k]);
    const type = dependency(values);
    groups[type]?.set(k, values);
  }
  return groups;
}
// Reject a projection in full if any predicted site would be lost.
export function locate(group, source, target, anchored) {
  const [dx, dy] = anchored ? displacement(source, target, group.keys()) : [0, 0];
  const out = new Map();
  for (const [k, values] of group) {
    const x = (k % target.w) + dx,
      y = Math.floor(k / target.w) + dy;
    if (x < 0 || x >= target.w || y < 0 || y >= target.h) return null;
    out.set(x + y * target.w, values);
  }
  return out;
}
export function verify(group, actual) {
  if (!group?.size) return null;
  let consistent = true;
  for (const [k, values] of group) {
    const found = actual.get(k);
    if (!found) return { role: false, values: false };
    if (!found.every((v, i) => v === values[i])) consistent = false;
  }
  return { role: true, values: consistent };
}
