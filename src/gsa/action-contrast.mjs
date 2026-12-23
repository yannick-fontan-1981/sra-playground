// The modal response can include a clock. A different outcome is evidence
// of control at the opening only. Do not classify ties or uniform panels.
export function contrasts(probes) {
  const counts = new Map();
  for (const p of probes) counts.set(p.group, (counts.get(p.group) ?? 0) + 1);
  const [top] = [...counts].sort((a, b) => b[1] - a[1]);
  if (!top || counts.size < 2 || top[1] * 2 <= probes.length) return [];
  return probes.map((p) => ({
    shape: p.shape,
    active: p.pass || (!!p.size && p.group !== top[0]),
    remote: !!p.size && !p.near && p.group !== top[0],
  }));
}
export function exemplars(rows, fold, drop = []) {
  const by = new Map();
  for (const r of rows) {
    if (r.split !== 'development' || r.fold === fold || drop.includes(r.fold)) continue;
    const items = contrasts(r.probes);
    if (!items.length) continue;
    if (!by.has(r.fold)) by.set(r.fold, []);
    by.get(r.fold).push(...items);
  }
  return [...by].map(([id, items]) => ({ id, items }));
}
// Relative shape and grouping, invariant to reflections and exchange of axes.
function cost(a, b) {
  let d = Math.abs(a[0] - b[0]) + Math.abs(a[3] - b[3]) + Math.abs(a[4] - b[4]);
  for (const i of [7, 8, 13]) d += Math.abs(a[i] - b[i]);
  for (const i of [5, 9, 14]) {
    d += Math.abs(Math.max(a[i], a[i + 1]) - Math.max(b[i], b[i + 1]));
    d += Math.abs(Math.min(a[i], a[i + 1]) - Math.min(b[i], b[i + 1]));
  }
  return d;
}
export function estimate(shape, model) {
  const votes = [];
  for (const { id, items } of model) {
    let d = Infinity,
      n = 0,
      active = 0,
      remote = 0;
    for (const item of items) {
      const v = cost(shape, item.shape);
      if (v > d) continue;
      if (v < d) {
        d = v;
        n = active = remote = 0;
      }
      active += Number(item.active);
      remote += Number(item.remote);
      n++;
    }
    votes.push({ id, d, active: active / n, remote: remote / n, w: 1 / (1 + d) ** 2 });
  }
  votes.sort((a, b) => a.d - b.d);
  const top = votes.slice(0, 5);
  const sum = (fn) => top.reduce((s, t) => s + fn(t), 0);
  const mean = (k) => sum((x) => x.w * x[k]) / (sum((x) => x.w) || 1);
  return { active: mean('active'), remote: mean('remote'), from: top.map((t) => t.id) };
}
