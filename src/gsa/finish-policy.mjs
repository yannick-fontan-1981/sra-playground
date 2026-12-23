import { groups } from './goal-views.mjs';
import { scoreViews } from './finish-models.mjs';
export const arms = ['scene', 'objects', 'time', 'joint', 'adaptive', 'first', 'amplitude', 'rotated'];
export function evaluate(menu, trees, misses = new Map()) {
  return menu.map((r) => {
    const leaves = scoreViews(trees, r);
    const fixed = leaves.map((l) => l.p);
    const p = leaves.map((l) => l.p / (1 + (misses.get(l.key) ?? 0)));
    const mean = p.reduce((s, x) => s + x, 0) / 3;
    const spread = Math.max(...p) - Math.min(...p);
    return { i: r.i, volume: r.volume, keys: leaves.map((l) => l.key), fixed, p, mean, spread };
  });
}
// Compare forecasts on the SAME menu. A failed terminal prediction
// weakens that leaf for this episode only. It cannot refute a game law.
export function choose(alternatives, arm, t, used = []) {
  if (!alternatives.length) return null;
  const untouched = alternatives.filter((r) => !used.includes(r.i));
  const menu = untouched.length ? untouched : alternatives;
  const value = (r) => {
    if (arm === 'first') return 0;
    if (arm === 'amplitude') return r.volume;
    if (arm === 'joint') return r.fixed.reduce((s, x) => s + x, 0) / 3;
    if (groups.includes(arm)) return r.fixed[groups.indexOf(arm)];
    return r.mean + (t < 4 ? 0.45 * r.spread : 0);
  };
  const order = menu.slice().sort((a, b) => value(b) - value(a) || a.i - b.i);
  const proposal = order[0];
  const row =
    arm === 'rotated' && order.length > 1
      ? order.slice(1).sort((a, b) => Number(a.i <= proposal.i) - Number(b.i <= proposal.i) || a.i - b.i)[0]
      : proposal;
  return {
    row,
    target: proposal.i,
    gap: order.length > 1 ? value(order[0]) - value(order[1]) : null,
    options: order.length,
  };
}
export function revise(misses, row) {
  row.keys.forEach((k, i) => misses.set(k, (misses.get(k) ?? 0) + row.fixed[i]));
}
// New control opening fixed without reading trial three outcomes.
// Prefer a different command and break ties by forecast volume then index.
export function newStart(entries, old) {
  const fresh = entries.filter((r) => !old.includes(r.i));
  const pool = fresh.length ? fresh : entries.filter((r) => r.i !== old.at(-1));
  return (pool.length ? pool : entries).slice().sort((a, b) => b.volume - a.volume || a.i - b.i)[0].i;
}
