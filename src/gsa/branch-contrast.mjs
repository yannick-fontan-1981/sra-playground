import { equal } from './learn-motion.mjs';
import { moves } from './observable-properties.mjs';

// Each row is one intervention on the same public scene. Never turn
// disappearance, terminal states, or sole observations into zero vectors.
export function contrast(rows, i, role) {
  const v = rows[i].actual?.[role];
  if (!v) return null;
  const alternatives = rows.flatMap((r, j) => (j !== i && r.actual?.[role] ? [r.actual[role]] : []));
  if (!alternatives.length) return null;
  const changed = alternatives.some((w) => !equal(v, w));
  return {
    v,
    changed,
    specific: changed && !!moves(v),
    rest: alternatives.some((w) => !moves(w)),
    complete: alternatives.length === rows.length - 1,
  };
}
export function audit(scene) {
  const counts = { readable: 0, mobile: 0, specific: 0, rest: 0, same: 0, partial: 0 };
  for (const [i, r] of scene.rows.entries())
    for (const role of Object.keys(r.actual ?? {})) {
      const e = contrast(scene.rows, i, role);
      if (!e) continue;
      counts.readable++;
      if (!moves(e.v)) continue;
      counts.mobile++;
      if (e.specific) {
        counts.specific++;
        if (e.rest) counts.rest++;
      } else if (e.complete) counts.same++;
      else counts.partial++;
    }
  return counts;
}
