import { MotionTree } from './motion-tree.mjs';
import { response, difference, challenge } from './causal-sensor.mjs';
const sameBox = (p, q) => p.bbox.every((v, k) => v === q.bbox[k]);
const center = (p, k) => p.bbox[k] + p.bbox[k + 2];
// Bind a single responder before the next action. No guessing across a
// collision of signatures. Never transfer a colour or an absolute position.
function roles(before, current) {
  const past = before ? new MotionTree(before).tracks : new Map();
  const now = new MotionTree(current).tracks;
  const eligible = [...now].map(([k, p]) => {
    const a = past.get(k);
    return { k, p, role: !a ? 'appeared' : sameBox(p, a) ? 'stationary' : 'moved' };
  });
  return eligible;
}
export function locate(previous, current, role) {
  if (!previous || !role) return null;
  const list = roles(previous, current).filter((t) => t.role === role);
  return list.length === 1 ? list[0].p.bbox : null;
}
export function measure(previous, before, after) {
  const e = response(before, after);
  if (!e) return null;
  const afterTracks = new MotionTree(after).tracks;
  const all = roles(previous, before);
  const movers = all.filter((t) => afterTracks.has(t.k) && !sameBox(t.p, afterTracks.get(t.k)));
  const directions = [0, 0, 0, 0];
  for (const { k, p } of movers)
    for (let axis = 0; axis < 2; axis++) {
      const diff = center(afterTracks.get(k), axis) - center(p, axis);
      if (diff) directions[axis * 2 + Number(diff > 0)] = 1;
    }
  const sole = movers.length === 1 ? movers[0] : null;
  // The role is relative to the preceding gesture and deliberately excluded
  // from the absolute B contrast. A new reference alone cannot validate B.
  const role = previous && sole && all.filter((t) => t.role === sole.role).length === 1 ? sole.role : null;
  return { ...e, bits: e.bits.concat(directions), role, box: sole?.p.bbox ?? null };
}
export function mediation(main, other, absent) {
  const contrast = difference(main, other),
    removal = difference(main, absent);
  if (!contrast || !removal) return null;
  // Both controls must agree on the direction of a change. Ignore a
  // difference of volume alone for eligibility.
  const stable = contrast.map((v, i) => (v === removal[i] ? v : 0));
  if (!stable.slice(0, -1).some(Boolean)) return null;
  const mode = stable[0] === 1 ? 'enabled' : stable[0] === -1 ? 'suppressed' : 'modified';
  return { stable, mode };
}
export function verify(expected, a, b) {
  const observed = difference(a, b);
  const result = challenge(expected, observed);
  const specific = observed?.some((v, i) => i < observed.length - 1 && v !== 0 && v === expected[i]);
  return {
    ...result,
    verdict: result.verdict === 'supported' && !specific ? 'inconclusive' : result.verdict,
  };
}
export function boxHit(box, actual) {
  return box && actual ? !!actual.box && box.every((v, i) => v === actual.box[i]) : null;
}
