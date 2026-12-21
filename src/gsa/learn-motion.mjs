import { moves, value } from './observable-properties.mjs';
export const stationary = [0, 0];
export const equal = (a, b) => a[0] === b[0] && a[1] === b[1];
export const boundary = (r) => (r.outside ? stationary : r.step);
export const gain = (r) => Number(!moves(r.actual)) - Number(equal(r.step, r.actual));
// Rules are exceptions to the border-protected response. A missing feature
// always delegates to the parent. Index order breaks exact ties reproducibly.
export function stop(tree, programs, fields) {
  if (!tree || !fields) return false;
  const test = value(programs[tree.id], fields);
  if (test === null) return tree.fallback ?? false;
  const next = test ? tree.yes : tree.no;
  return typeof next === 'boolean' ? next : stop(next, programs, fields);
}
export function predict(tree, programs, row) {
  return stop(tree, programs, row.fields) ? stationary : boundary(row);
}
export function evaluate(tree, programs, rows) {
  const scores = {},
    wins = [],
    losses = [];
  let total = 0;
  for (const r of rows) {
    const s = stop(tree, programs, r.fields) ? gain(r) : 0;
    total += s;
    scores[r.fold] = (scores[r.fold] ?? 0) + s;
    if (s !== 0) (s > 0 ? wins : losses).push(r.key);
  }
  return { total, scores, wins, losses };
}
export const size = (t) => (!t || typeof t === 'boolean' ? 0 : 1 + size(t.yes) + size(t.no));
export function fit(rows, programs, indices, parent = false, avoid = -1) {
  const ranked = [];
  const weights = rows.map(gain);
  for (const id of indices) {
    if (id === avoid) continue;
    const p = programs[id],
      stats = [0, 0],
      groups = [new Set(), new Set()];
    for (let i = 0; i < rows.length; i++) {
      const w = weights[i] * (parent ? -1 : 1);
      if (!w) continue;
      const v = value(p, rows[i].fields);
      if (v === null) continue;
      stats[+v] += w;
      if (w > 0) groups[+v].add(rows[i].fold);
    }
    for (const flag of [false, true]) {
      const net = stats[+flag],
        families = groups[+flag].size;
      if (net < 2 || families < 2) continue;
      ranked.push({
        id,
        yes: flag ? !parent : parent,
        no: flag ? parent : !parent,
        fallback: parent,
        train: net,
        families,
        cost: p.cost,
      });
    }
  }
  return ranked.sort((a, b) => b.train - a.train || a.cost - b.cost || a.id - b.id);
}
export function specialize(tree, rows, programs, indices) {
  if (!tree) return null;
  const child = structuredClone(tree);
  for (const flag of [true, false]) {
    const subset = rows.filter((r) => value(programs[tree.id], r.fields) === flag);
    const k = flag ? 'yes' : 'no';
    child[k] = fit(subset, programs, indices, tree[k], tree.id)[0] ?? tree[k];
  }
  return child;
}
