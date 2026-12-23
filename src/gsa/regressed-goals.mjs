import { backwardPlan } from '../sic/algebra/regression.ts';
import { MotionTree } from './motion-tree.mjs';
import { project } from './intervention-effects.mjs';
import { distances } from './goal-distances.mjs';
const extent = (p) => Math.max(p.bbox[2] - p.bbox[0], p.bbox[3] - p.bbox[1]) + 1;
const pos = (x, y) => x + ',' + y;

// Build possible placements, then propagate required placements backwards
// from contact. Predictions use measured vectors, not an obstacle oracle.
export function contactGoal(frame, rows, allowed, budget, avoid) {
  const tracks = new MotionTree(frame).tracks,
    choices = [];
  const roles = new Set(rows.flatMap((r) => r.roles.map((t) => t.key)));
  for (const subject of [...roles].slice(0, 6)) {
    const a = tracks.get(subject);
    if (!a) continue;
    const [x, y, r, d] = a.bbox;
    const ops = allowed.flatMap((i) => {
      const v = rows[i].actual?.[subject];
      return v && v.some(Boolean) && rows[i].roles.some((t) => t.key === subject) ? [{ i, v }] : [];
    });
    if (!ops.length) continue;
    const root = pos(x, y),
      nodes = new Map([[root, [x, y, 0]]]),
      edges = [];
    for (const [key, [u, v, n]] of nodes) {
      if (n >= budget) continue;
      for (const o of ops) {
        const l = u + o.v[0],
          m = v + o.v[1];
        if (l < 0 || m < 0 || l + r - x >= frame[0].length || m + d - y >= frame.length) continue;
        const next = pos(l, m);
        if (!nodes.has(next)) {
          if (nodes.size >= 192) continue;
          nodes.set(next, [l, m, n + 1]);
        }
        edges.push({ before: key, after: next, i: o.i });
      }
    }
    const targets = [...tracks]
      .filter(
        ([k, b]) =>
          k !== subject &&
          extent(b) < frame.length / 2 &&
          ops.every((o) => {
            const step = rows[o.i].actual?.[k];
            return step && !step.some(Boolean);
          }),
      )
      .sort(([, b], [, c]) => Math.abs(extent(a) - extent(b)) - Math.abs(extent(a) - extent(c)));
    for (const [target, b] of targets.slice(0, 10)) {
      const id = JSON.stringify([subject, target]);
      if (avoid.has(id)) continue;
      const radius = Math.max(1, Math.floor(Math.min(extent(a), extent(b)) / 2));
      const near = ([l, m]) =>
        Math.max(
          Math.abs(2 * l + r - x - b.bbox[0] - b.bbox[2]),
          Math.abs(2 * m + d - y - b.bbox[1] - b.bbox[3]),
        ) <= radius;
      const goals = [...nodes].filter(([, p]) => near(p)).map(([k]) => k);
      if (!goals.length || goals.includes(root)) continue;
      const paths = distances(edges, goals, budget);
      const route = paths.get(root);
      if (!route?.length) continue;
      const costs = Object.fromEntries(
        edges
          .filter((e) => e.before === root && paths.has(e.after))
          .map((e) => [e.i, 1 + paths.get(e.after).length]),
      );
      const score =
        2 +
        Number(extent(a) === extent(b)) +
        Number(a.area === b.area) +
        Number(ops.length > 1) -
        route.length * 0.3;
      choices.push({
        kind: 'contact',
        id,
        subject,
        target,
        radius,
        route,
        costs,
        score,
        truncated: nodes.size >= 192,
      });
    }
  }
  return choices.sort((a, b) => b.score - a.score)[0];
}
// A hypothesis of uniform completion over independently writable sites.
// Equivalent sites have the same producers and threats and share one fact.
export function coverageGoal(block, s, allowed, budget, avoid) {
  const writes = allowed.map((i) => [i, project(block, s, i)]);
  const sets = new Map();
  for (const [i, m] of writes)
    for (const [k, to] of m) {
      const key = s.pixels[k] + '>' + to;
      if (!sets.has(key)) sets.set(key, { to, indices: new Set(), actions: new Set() });
      const group = sets.get(key);
      group.indices.add(k);
      group.actions.add(i);
    }
  const choices = [];
  for (const [key, g] of sets) {
    if (g.actions.size < 2 || g.indices.size < 2 || avoid.has(key)) continue;
    const signatures = new Map();
    for (const k of g.indices) {
      const signs = writes.map(([, m]) => (!m.has(k) ? 0 : m.get(k) === g.to ? 1 : -1));
      signatures.set(signs.join(','), signs);
    }
    if (signatures.size < 2 || signatures.size > 16) continue;
    const goal = [...signatures.keys()];
    const ops = writes
      .map(([i], j) => ({
        id: String(i),
        needs: [],
        adds: goal.filter((k) => signatures.get(k)[j] === 1),
        removes: goal.filter((k) => signatures.get(k)[j] === -1),
      }))
      .filter((op) => op.adds.length);
    const result = backwardPlan([], goal, ops, 128);
    if (result?.status !== 'plan' || result.chain.length < 2 || result.chain.length > budget) continue;
    const route = result.chain.map((t) => Number(t.operator.id));
    const costs = {};
    for (const op of ops) {
      const suffix = backwardPlan(op.adds, goal, ops, 128);
      if (suffix?.status === 'plan') costs[op.id] = 1 + suffix.chain.length;
    }
    choices.push({
      kind: 'completion',
      id: key,
      route,
      costs,
      sites: [...g.indices],
      to: g.to,
      score: 3 + Math.min(1, goal.length / 5) - route.length * 0.3,
    });
  }
  return choices.sort((a, b) => b.score - a.score)[0];
}
export function reached(goal, frame) {
  if (goal.kind === 'completion')
    return goal.sites.every((k) => frame[Math.floor(k / frame[0].length)]?.[k % frame[0].length] === goal.to);
  const objects = new MotionTree(frame).tracks;
  const a = objects.get(goal.subject),
    b = objects.get(goal.target);
  if (!a || !b) return null;
  return [0, 1].every((j) => Math.abs(a.bbox[j] + a.bbox[j + 2] - b.bbox[j] - b.bbox[j + 2]) <= goal.radius);
}
