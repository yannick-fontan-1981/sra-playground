import { anchors, nearPoint } from './interaction-conditions.mjs';
// A role is described only relative to its peers and the other groups on
// this board. Never match absolute colours, counts, sizes or coordinates.
export function relations(items, p) {
  const peers = items.filter((q) => q.width === p.width && q.height === p.height);
  const other = items.filter((q) => q.width !== p.width || q.height !== p.height);
  const n = peers.length;
  const matches = peers.filter((q) => q.color === p.color).length;
  const neighbours = peers.filter((q) => q !== p && (q.point.x === p.point.x || q.point.y === p.point.y));
  const foreign = other.filter((q) => q.color === p.color);
  return [
    Number(matches * 2 < n),
    Number(matches === 1),
    Number(matches * 2 > n),
    Number(foreign.length > 0),
    Number(foreign.some((q) => q.width * q.height < p.width * p.height)),
    Number(neighbours.some((q) => q.color === p.color)),
    Number(neighbours.some((q) => q.color !== p.color)),
    Number(matches > 1 && matches * 2 < n),
    Number(n > 1 && matches === n),
    Number(
      neighbours.some((q) => q.point.x === p.point.x) && neighbours.some((q) => q.point.y === p.point.y),
    ),
  ];
}
export function lesson(frame, point) {
  const options = anchors(frame);
  const p =
    options.find((t) => t.point.x === point.x && t.point.y === point.y) ??
    options.find((t) => nearPoint(t.point, point));
  if (!p) return null;
  const family = options.filter((q) => q.width === p.width && q.height === p.height);
  if (family.length < 2 || new Set(family.map((q) => q.color)).size < 2) return null;
  const expected = family.map((q) => relations(options, q));
  return relations(options, p).map((v, k) => v - expected.reduce((n, r) => n + r[k], 0) / expected.length);
}
export function train(sources, fold, drop = []) {
  const groups = new Map();
  for (const r of sources) {
    if (r.split !== 'development' || fold === r.fold || drop.includes(r.fold) || !r.differences.length)
      continue;
    const group = groups.get(r.fold) ?? [];
    group.push(...r.differences);
    groups.set(r.fold, group);
  }
  return [...groups].map(([id, rows]) => ({
    id,
    weights: rows[0].map((_, j) => rows.reduce((n, row) => n + row[j], 0) / rows.length),
  }));
}
export function panel(frame) {
  const items = anchors(frame);
  const p = items.find(
    (p) =>
      p.width === p.height &&
      items.filter((q) => q.width === p.width && q.height === p.height).length > items.length / 2,
  );
  if (!p) return null;
  const peers = items.filter((q) => q.width === p.width && q.height === p.height);
  const grid =
    new Set(peers.map((t) => t.point.y)).size >= 3 && new Set(peers.map((t) => t.point.x)).size >= 3;
  if (!grid || new Set(peers.map((t) => t.color)).size < 2) return null;
  return { items, peers };
}
export function ranked(board, model, visited, arm) {
  const { items, peers } = board;
  const available = peers.filter((t) => !visited.some((q) => nearPoint(q, t.point)));
  if (!available.length) return null;
  const scores = available.map((t) => {
    const role = relations(items, t);
    const votes = model.map((m) => role.reduce((n, v, k) => n + v * m.weights[k], 0));
    const score = votes.reduce((n, v) => n + v, 0);
    const freq = peers.filter((q) => q.color === t.color).length;
    return {
      p: t,
      score: arm === 'rare' ? -freq : arm === 'local' ? 0 : arm === 'reverse' ? -score : score,
      role,
    };
  });
  return scores.sort((a, b) => b.score - a.score)[0];
}
