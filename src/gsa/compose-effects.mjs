import { path } from './autonomous.ts';
import { MotionTree } from './motion-tree.mjs';
import { moves, add, diff } from './observable-properties.mjs';

const norm = (v) => Math.max(...v.map(Math.abs));
const centre = (p) => [p.bbox[0] + p.bbox[2], p.bbox[1] + p.bbox[3]];
const extent = (p) => Math.max(p.bbox[2] - p.bbox[0], p.bbox[3] - p.bbox[1]) + 1;
const repeat = (a, n) => Array.from({ length: n }, (_, j) => a[j % a.length]);

// Displacements are relative to the other role. A common translation
// cannot bring two objects together. A collision is a proposed subgoal,
// not a reward or a guarantee of persistence.
export function meet(a, b, operators, frame, budget) {
  const gap = diff(centre(b), centre(a));
  const inside = (p, d) =>
    p.bbox[0] + d[0] >= 0 &&
    p.bbox[1] + d[1] >= 0 &&
    p.bbox[2] + d[0] < frame[0].length &&
    p.bbox[3] + d[1] < frame.length;
  const initial = { x: [0, 0], y: [0, 0], gap };
  const near = Math.max(1, Math.floor(Math.min(extent(a), extent(b)) / 2));
  if (norm(gap) <= near || !operators.length) return null;
  const route = path(
    initial,
    (s) => norm(s.gap) <= near,
    (s) =>
      operators.flatMap(({ i, u, v }) => {
        const x = add(s.x, u),
          y = add(s.y, v);
        const next = diff(
          gap,
          diff(x, y).map((z) => 2 * z),
        );
        return inside(a, x) && inside(b, y) ? [{ i, x, y, gap: next }] : [];
      }),
    (s) => [s.x, s.y].join(),
    budget,
  );
  return route?.length ? route : null;
}
export function compose(frames, blocks, prep, open, raw = false, budget = 8) {
  const choices = [],
    n = blocks[0].rows.length;
  for (const [slot, block] of blocks.entries()) {
    const frame = frames[slot];
    const tracks = new MotionTree(frame).tracks;
    const prefix = slot ? [prep] : [];
    const before = blocks[0].rows;
    const weight = (r) => (raw ? r.changed : r.differential);
    const candidates = block.rows.filter((r) => weight(r) > 0).sort((a, b) => weight(b) - weight(a));
    const leads = new Set();
    for (const r of candidates)
      for (const key of Object.keys(r.actual ?? {})) {
        if (raw ? moves(r.actual[key]) : r.roles.some((o) => o.key === key)) leads.add(key);
      }
    for (const subject of [...leads].slice(0, 8)) {
      const a = tracks.get(subject);
      if (!a) continue;
      const targets = [...tracks]
        .filter(([k, p]) => k !== subject && extent(p) < frame.length / 2)
        .sort(
          ([, p], [, q]) =>
            Math.abs(extent(p) - extent(a)) - Math.abs(extent(q) - extent(a)) ||
            norm(diff(centre(a), centre(p))) - norm(diff(centre(a), centre(q))),
        );
      for (const [target, b] of targets.slice(0, 12)) {
        const operators = [];
        for (const r of candidates) {
          const u = r.actual?.[subject],
            v = r.actual?.[target];
          if (!u || !v || !moves(u) || !moves(diff(u, v))) continue;
          if (!raw && !r.roles.some((o) => o.key === subject)) continue;
          operators.push({ i: r.i, u, v });
        }
        if (!operators.length) continue;
        const route = meet(a, b, operators, frame, budget - prefix.length);
        if (!route) continue;
        const chain = route.map((s) => s.i);
        const first = chain[0];
        const opened = !!slot && open.includes(first);
        const stable = operators
          .filter((o) => chain.includes(o.i))
          .every((o) => {
            const other = blocks[1 - slot].rows[o.i].actual?.[subject];
            return other && other[0] === o.u[0] && other[1] === o.u[1];
          });
        const score =
          12 +
          Number(extent(a) === extent(b)) * 2 +
          Number(a.area === b.area) +
          Number(stable) +
          Number(!norm(route.at(-1).gap)) +
          Number(opened) * 3 +
          Number(new Set(chain).size > 1) -
          0.35 * (chain.length + prefix.length);
        choices.push({
          kind: 'meet',
          slot,
          subject,
          target,
          score,
          stable,
          opened,
          chain,
          route,
          path: prefix.concat(chain, repeat([chain.at(-1)], budget - prefix.length - chain.length)),
        });
      }
    }
    // Use an observed enabling prefix, a remote intervention or a
    // differential response as an alternative experiment.
    for (const r of candidates) {
      const opened = !!slot && open.includes(r.i);
      const remote = !raw && r.remote > 0;
      const strength = Math.log2(1 + weight(r));
      const score = strength + 3 * Number(opened) + 2 * Number(remote) - slot;
      const next = candidates.find((t) => t.i !== r.i && (!slot || weight(before[t.i]) > 0));
      for (const chain of [[r.i], ...(next ? [[r.i, next.i]] : [])]) {
        const kind = opened ? 'enable' : remote ? 'remote' : 'response';
        choices.push({
          kind,
          score: score - 0.1 * chain.length,
          slot,
          opened,
          chain,
          path: prefix.concat(repeat(chain, budget - prefix.length)),
        });
      }
    }
  }
  const selected = [];
  const ordered = choices.sort((a, b) => b.score - a.score);
  const pick = (f) => {
    const q = ordered.find((t) => f(t) && selected.every((s) => s.path.join() !== t.path.join()));
    if (q) selected.push(q);
  };
  pick(() => true);
  pick((t) => t.opened || t.kind === 'remote' || (t.kind === 'meet' && new Set(t.chain).size > 1));
  pick((t) => selected.every((s) => s.path[0] !== t.path[0]));
  for (let i = 0; i < 3 && selected.length < 3; i++) pick(() => true);
  // If the observations do not supply three distinct plans, retain
  // a matched exploration fallback and label it as such.
  for (let i = 0; i < n && selected.length < 3; i++) {
    const seq = repeat([i, (i + 1) % n], budget);
    if (!selected.some((s) => s.path.join() === seq.join())) selected.push({ kind: 'explore', path: seq });
  }
  return selected.slice(0, 3);
}
