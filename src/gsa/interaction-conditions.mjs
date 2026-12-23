import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
const key = ({ x, y }) => x + '/' + y;
const overlap = (p, q) => Math.abs(p.x - q.x) <= 1 && Math.abs(p.y - q.y) <= 1;
export function changes(a, b) {
  const points = [];
  for (let y = 0; y < a.length; y++)
    for (let x = 0; x < a[y].length; x++) if (a[y][x] !== b[y]?.[x]) points.push({ x, y });
  return points;
}
// Relative positions within a group and distances from edges, no palette
// codes, game labels, absolute point or elapsed gesture in transferable facts.
export function anchors(frame, history = []) {
  const h = frame.length,
    w = frame[0].length,
    byPoint = new Map();
  const items = geometricComponents(frame).flatMap(({ area, bbox: [l, t, r, b], rectangular }) => {
    const width = r - l + 1,
      height = b - t + 1;
    if (area < 2 || width > w / 2 || height > h / 2) return [];
    const x = Math.floor((l + r) / 2),
      y = Math.floor((t + b) / 2);
    return [{ x, y, width, height, rectangular, area, l, t, r, b, color: frame[y][x] }];
  });
  const groups = new Map();
  for (const p of items) {
    const k = [p.width, p.height].join('/');
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(p);
  }
  const last = history.at(-1),
    seen = new Set(history.map((e) => key(e.point)));
  for (const group of groups.values())
    for (const p of group) {
      const { l, t, r, b, area, x, y, width, height, color, rectangular } = p;
      const point = { x, y },
        id = key(point);
      const peers = group.filter((q) => q !== p),
        row = peers.filter((q) => q.y === y),
        col = peers.filter((q) => q.x === x);
      const count = peers.length;
      const near = (z) => z.x >= l - 1 && z.x <= r + 1 && z.y >= t - 1 && z.y <= b + 1;
      const same = last && overlap(point, last.point);
      const affected = last?.delta.some(near);
      const connected = last?.delta.some(
        (z) => Math.abs(z.x - last.point.x) <= width && Math.abs(z.y - last.point.y) <= height,
      );
      const shape = [
        Math.min(width, height) / Math.max(width, height),
        Number(width > height),
        Number(width < height),
        area / (width * height),
        +rectangular,
        Math.min(1, (width / w) * 4),
        Math.min(1, (height / h) * 4),
        Number(count > 0),
        Math.min(1, count / 5),
        Number(row.length > 0),
        Number(col.length > 0),
        Number(row.length && row.every((q) => q.x > x)),
        Number(col.length && col.every((q) => q.y > y)),
        Number(peers.some((q) => q.color === color)),
        (2 * Math.min(x, w - 1 - x)) / w,
        (2 * Math.min(y, h - 1 - y)) / h,
        Number(y >= h / 2),
        Number(x >= w / 2),
      ];
      const condition = last
        ? [
            +same,
            +seen.has(id),
            +affected,
            +connected,
            +!!last.delta.length,
            Number(last.point.y === y),
            Number(last.point.x === x),
            Number(last.color === color),
            Number(last.width === width && last.height === height),
            Number(last.point.x < x),
            Number(last.point.y < y),
          ]
        : [];
      const salience =
        Number(count > 0) +
        Number(row.length + col.length > 0) +
        Number(area >= 4) +
        Number(width === height);
      const prior = byPoint.get(id);
      if (!prior || prior.salience < salience)
        byPoint.set(id, { point, color, width, height, shape, condition, salience });
    }
  return [...byPoint.values()]
    .sort((a, b) => b.salience - a.salience || a.point.y - b.point.y || a.point.x - b.point.x)
    .slice(0, 96);
}
export const nearPoint = overlap;

// One vote per demonstrated family. A rival centre in a demonstration is
// unchosen at that instant, not necessarily an ineffective button.
export function lessons(rows, fold, drop = []) {
  const cases = [];
  for (const r of rows) {
    if (!r.pass || r.split !== 'development' || r.fold === fold || drop.includes(r.fold)) continue;
    for (const m of r.moves) {
      if (!m.negative.length) continue;
      cases.push({ fold: r.fold, shape: m.shape, condition: m.condition });
    }
  }
  return cases;
}
function distance(a, b) {
  let d = 0;
  for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]);
  return d / a.length;
}
function nearest(p, cases, mode) {
  const votes = new Map();
  const conditional = mode !== 'blind' && p.condition.length;
  for (let j = 0; j < cases.length; j++) {
    const e = cases[j];
    if (conditional && !e.condition.length) continue;
    if (!conditional && e.condition.length) continue;
    let d = distance(p.shape, e.shape);
    if (conditional) {
      const facts = mode === 'wrong' ? e.condition.map((x) => 1 - x) : e.condition;
      d += distance(p.condition, facts);
    }
    if (d < (votes.get(e.fold) ?? Infinity)) votes.set(e.fold, d);
  }
  const first = [...votes].sort((a, b) => a[1] - b[1]).slice(0, 2);
  return {
    score: first.length ? first.reduce((n, [, d], i) => n + d / (1 + i), 0) : Infinity,
    from: first.map(([id]) => id),
  };
}
export function nominate(candidates, history, cases, arm) {
  if (!candidates.length) return null;
  const last = history.at(-1),
    seen = new Set(history.map((e) => key(e.point)));
  const banned = new Set(history.filter((e) => !e.delta.length).map((e) => key(e.point)));
  const possible = candidates.filter((p) => !banned.has(key(p.point)));
  if (!possible.length) return null;
  const dwell = Number(arm.split('/')[1]);
  const held = last && possible.find((p) => key(p.point) === key(last.point));
  if (held && last.delta.length && (arm === 'reactive' || (dwell && history.length % dwell !== 0)))
    return { p: held, from: [], why: 'hold' };
  const local = arm === 'local' || arm === 'reactive';
  const mode = dwell ? 'blind' : arm;
  const unvisited = possible.filter((p) => !seen.has(key(p.point)));
  const pool = (local || dwell) && unvisited.length ? unvisited : possible;
  if (local || !cases.length) return { p: pool[0], from: [], why: 'local' };
  const scored = pool.map((p) => ({ p, ...nearest(p, cases, mode) }));
  scored.sort((a, b) => a.score - b.score);
  if (!Number.isFinite(scored[0].score)) return { p: pool[0], from: [], why: 'local' };
  return { ...scored[0], why: mode };
}
