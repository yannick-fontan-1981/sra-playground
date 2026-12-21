// Perception adapter. Roles are local, vectors are displacements in cells.
// All bindings are computed before observing the predicted frame.
import { diff, moves } from './observable-properties.mjs';
import { equal } from './learn-motion.mjs';
const origin = (t) => t.bbox.slice(0, 2);
const mag = (d) => Math.abs(d[0]) + Math.abs(d[1]);
export function bindings(tree, command, past) {
  const tracks = [...tree.unique.values()],
    key = JSON.stringify([command.id, command.data ?? null]);
  const mobile = tracks.filter((t) => moves(t.step));
  const picture = new Map();
  for (const p of tracks) {
    const here = origin(p),
      prior = p.history.get(key),
      v = prior?.step;
    if (!v) continue;
    const history = past.get(p.id) ?? [];
    const q = history.filter((h) => h.key === key).at(-2);
    // A unique nearest moving partner and an independent reference are hypotheses.
    let nearest = null,
      distance = Infinity;
    for (const other of mobile) {
      if (p === other) continue;
      const n = mag(diff(origin(other), here));
      if (n < distance) {
        nearest = other;
        distance = n;
      } else if (n === distance) nearest = null;
    }
    const drift = p.step ?? [0, 0];
    const pointer = command.data?.x != null ? [command.data.x - here[0], command.data.y - here[1]] : null;
    const inside = (d) => p.bbox.every((x, i) => x + d[i % 2] >= 0 && x + d[i % 2] < tree.size[i % 2]);
    const bottom = tree.size.map((n, i) => n - p.bbox[i + 2] - 1);
    const limits = [here.map((x) => -x), bottom];
    const vectors = {
      response: v,
      drift,
      older: history.at(-2)?.step ?? null,
      earlier: history.at(-3)?.step ?? null,
      prior: q?.step ?? null,
      companion: nearest?.step ?? null,
      companionPrior: nearest?.history.get(key)?.step ?? null,
      gap: nearest ? diff(origin(nearest), here) : null,
      pointer,
      consensus:
        mobile.length >= 2 && mobile.every((t) => equal(t.step, mobile[0].step)) ? mobile[0].step : null,
    };
    const tangent = !!nearest && equal(nearest.step, drift);
    const role = nearest ? (tangent ? 'together' : 'different') : 'unbound';
    const shape = (d) => (!moves(d) ? 'still' : d.every(Boolean) ? 'diagonal' : 'axial');
    const since = tree.tick - prior.tick + 1;
    picture.set(p.id, {
      vectors,
      limits,
      relation: {
        role,
        motion: shape(v),
        recent: since === 1,
        inertia: shape(drift),
        edge: !inside(v),
        matched: equal(drift, v),
        repeated: !!q && equal(v, q.step),
        action: pointer ? 'point' : 'symbol',
        cohort: mobile.length > 1,
        anchor: tracks.some((t) => t !== p && t.step && !moves(t.step)),
      },
    });
  }
  return picture;
}
export function remember(tree, command, past) {
  const key = JSON.stringify([command.id, command.data ?? null]);
  for (const t of tree.unique.values()) {
    if (!t.step) continue;
    const seq = past.get(t.id) ?? [];
    past.set(t.id, [...seq.slice(-2), { key, step: t.step }]);
  }
}
