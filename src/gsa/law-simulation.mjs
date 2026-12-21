// Roll out a *hypothesis* under a repeated input and constant partner motion.
// The caller provides no intermediate observations. Stop when the effect leaves
// the visible frame. Relations can change; held-constant roles are a hypothesis.
import { project, vector } from './vector-laws.mjs';
import { add, diff } from './observable-properties.mjs';
export function integrate(law, x, n) {
  const s = structuredClone({ vectors: x.vectors, limits: x.limits });
  const v = s.vectors;
  const positions = [];
  let offset = [0, 0];
  for (let i = 0; i < n; i++) {
    const y = project(law, s);
    if (!y) break;
    offset = add(offset, y);
    positions.push(offset);
    s.limits = s.limits.map((b) => diff(b, y));
    if (v.pointer) v.pointer = diff(v.pointer, y);
    if (v.gap && v.companion) v.gap = diff(add(v.gap, v.companion), y);
    v.prior = v.response;
    v.earlier = v.older;
    v.older = v.drift;
    v.drift = y;
    v.response = y;
  }
  return positions;
}
// A stationary camera and a reference used as an origin predict different
// absolute motion. Do not identify a frame change without an independent anchor.
export function relative(law, x, frame, anchor) {
  if (!anchor || !frame) return null;
  const v = Object.fromEntries(
    Object.entries(x.vectors).map(([k, d]) => [k, d && !['gap', 'pointer'].includes(k) ? diff(d, frame) : d]),
  );
  const local = vector(law, { ...x, vectors: v });
  return local ? add(local, frame) : null;
}
export function compose(learned, extensions) {
  const proposals = [];
  for (const t of extensions) {
    for (const op of ['plus', 'minus']) proposals.push([op, learned, t]);
  }
  return proposals;
}
