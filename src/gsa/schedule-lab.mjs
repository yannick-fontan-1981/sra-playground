// An independently moving subject can operate a remote switch.
// Bind links by connected pigment first, then search in a product
// of both positions, direction, latches and previously recorded motions.
import { readIntentions } from './strategy.mjs';
import { dirs } from './causal-relations.mjs';
const key = (x, y) => x + ',' + y;
const square = (rows, p, n) => {
  const d = n >> 1;
  return rows.slice(p.y - d, p.y + d + 1).flatMap((r) => r.slice(p.x - d, p.x + d + 1));
};
const body = (m, p, rows, ink) => {
  const n = m.actor.w,
    mid = (n * n) >> 1;
  return square(rows, m.nodes.get(p), n).every((c, i) => c === (i === mid ? m.floor : ink));
};
function portalPairs(m) {
  const n = m.actor.w;
  for (const [k, p] of m.nodes) {
    if (m.actions.has(k)) continue;
    const c = m.rows[p.y][p.x];
    if (c === m.floor || c === m.actor.ink || c === m.otherInk) continue;
    const v = square(m.rows, p, n);
    if (v.filter((t) => t === c).length <= n) continue;
    const seen = new Set([k]),
      queue = [p];
    for (const t of queue)
      for (const [dx, dy] of dirs.slice(1)) {
        const x = t.x + dx,
          y = t.y + dy,
          tag = key(x, y);
        if (m.rows[y]?.[x] === c && !seen.has(tag)) {
          seen.add(tag);
          queue.push({ x, y });
        }
      }
    const ends = [];
    for (const [u, q] of m.nodes) {
      if (q.x <= n / 2 || q.y <= n / 2 || m.rows[q.y][q.x] !== m.floor) continue;
      const ring = square(m.rows, q, n + 2);
      if (
        ring.filter((v) => v === c).length !== 4 * (n + 1) ||
        ring.filter((v) => v === m.floor).length !== n * n
      )
        continue;
      if (seen.has(key(q.x, q.y - (n >> 1) - 1))) ends.push(u);
    }
    if (ends.length !== 2) continue;
    m.actions.set(k, { operate: true, restore: true });
    ends.forEach((t, i) => m.actions.set(t, { requires: k, exit: ends[1 - i] }));
  }
}
export function timetable(m) {
  if (m.kind !== 'delegate') return;
  const start = m.nodes.get(m.origin),
    n = m.pitch;
  m.floor = m.rows[start.y][start.x];
  const candidates = [];
  const edges = new Map();
  for (const [p, a] of m.nodes) {
    const ink = m.rows[a.y - 1][a.x];
    if (ink !== m.actor.ink && ink !== m.floor && body(m, p, m.rows, ink)) candidates.push([p, ink]);
    const exits = [];
    for (let d = 1; d <= 4; d++) {
      const v = key(a.x + n * dirs[d][0], a.y + n * dirs[d][1]);
      if (m.nodes.has(v)) exits.push({ d, v });
    }
    edges.set(p, exits);
  }
  if (candidates.length !== 1) return;
  const [[origin, ink]] = candidates;
  const rail = new Set([origin]);
  for (const u of rail) for (const { v } of edges.get(u)) rail.add(v);
  if (rail.has(m.origin) || edges.get(origin).length !== 1 || [...rail].some((v) => edges.get(v).length > 2))
    return;
  m.otherInk = ink;
  portalPairs(m);
  const latches = [...m.actions].filter(([, v]) => v.touch).map(([t]) => t);
  const holds = [...m.actions].filter(([k, v]) => v.restore && !rail.has(k)).map(([k]) => k);
  if (latches.length > 6 || holds.length > 4) return;
  return { ...m, edges, rail, holds, latches, other: origin };
}
// Selection of an auxiliary trajectory is paid for like any other
// intervention. Only an executed movement advances the shared clock.
function signal(m, s, q) {
  const bit = m.latches.indexOf(q);
  if (bit >= 0) s.bits ^= 1 << bit;
}
function gate(m, s, input, echoes) {
  const bit = m.latches.indexOf(input);
  if (bit >= 0) return !!(s.bits & (1 << bit));
  return input === s.p || input === s.q || echoes.includes(input);
}
function pass(m, s, v, echoes) {
  const z = m.actions.get(v);
  return !z?.requires || z.exit || gate(m, s, z.requires, echoes);
}
function advance(m, s, d, v, history) {
  const echoes = history.map((h) => h[Math.min(h.length - 1, s.tick)]);
  if (!pass(m, s, v, echoes)) return;
  const t = { d, p: v, q: s.q, back: s.back, bits: s.bits, tick: s.tick + 1 };
  signal(m, t, v);
  const projected = history.map((h) => h[Math.min(h.length - 1, t.tick)]);
  const entries = new Set([v]);
  for (let i = 0; i < projected.length; i++) {
    const k = projected[i];
    if (k !== echoes[i] && !entries.has(k)) {
      entries.add(k);
      signal(m, t, k);
    }
  }
  const paths = m.edges.get(t.q).filter((a) => pass(m, t, a.v, projected));
  const onward = paths.find((a) => a.v !== t.back) ?? paths[0];
  if (onward) {
    t.back = s.q;
    t.q = onward.v;
    signal(m, t, t.q);
  }
  const portal = m.actions.get(v);
  if (portal?.exit && gate(m, t, portal.requires, projected)) {
    t.via = v;
    t.p = portal.exit;
  }
  t.echoes = projected;
  return t;
}
export function schedule(m, budget, delegation = true) {
  const start = { p: m.origin, q: m.other, back: '', tick: 0, bits: 0 };
  const jobs = [{ prefix: [], history: [], used: [] }];
  let best;
  for (const { prefix, history, used } of jobs) {
    const max = Math.max(0, ...history.map((h) => h.length - 1));
    const seen = new Set(),
      staged = new Set(),
      queue = [{ s: start, path: [] }];
    for (const { s, path } of queue) {
      const n = prefix.length + path.length;
      if (n >= Math.min(budget, best?.length ?? Infinity)) continue;
      const sig = [s.p, s.q, s.back, s.bits, Math.min(s.tick, max)].join('/');
      if (seen.has(sig)) continue;
      seen.add(sig);
      if (seen.size > 50000) break;
      if (delegation && m.holds.includes(s.p) && !used.includes(s.p) && !staged.has(s.p)) {
        staged.add(s.p);
        jobs.push({
          prefix: [...prefix, ...path, { ...start, d: 5 }],
          history: [...history, [m.origin, ...path.map((a) => a.p)]],
          used: [...used, s.p],
        });
      }
      for (const { d, v } of m.edges.get(s.p)) {
        const t = advance(m, s, d, v, history);
        if (!t) continue;
        if (m.targets.includes(t.p)) {
          const route = [...prefix, ...path, t];
          if (!best || route.length < best.length) best = route;
        } else queue.push({ s: t, path: [...path, t] });
      }
    }
  }
  return best;
}
export class ScheduleLab {
  boundary() {
    this.done = false;
    this.path = undefined;
    this.last = undefined;
  }
  propose(b) {
    if (this.done || ![1, 2, 3, 4, 5].every((d) => b.o.available_action_refs.includes('ACTION' + d))) return;
    if (!this.path) {
      const readings = readIntentions(b.rows);
      this.model = readings.length === 1 && timetable(readings[0]);
      this.path = this.model && schedule(this.model, b.left, !this.fixed);
    }
    if (!this.path?.length || (this.last && this.last !== b.o.observation_ref)) {
      this.done = true;
      return;
    }
    const m = this.model,
      t = this.path[0];
    const event = {
      laws: ['track traversal', 'delayed relay', 'edge-triggered latch'],
      objective: 'synchronise crossings',
      prior: false,
      forecast: this.path.map((a) => a.d),
      actor: t.p,
      other: t.q,
      relays: t.echoes ?? [],
      via: t.via,
      clock: t.tick,
      latches: t.bits,
      target: this.path.at(-1).p,
    };
    return {
      rule: 'schedule-revision',
      command: { action_ref: 'ACTION' + t.d, data: {} },
      cost: this.path.length,
      support: 27,
      operations: ['C01', 'S03', 'R03'],
      induction: { revision: event },
      test: (after) => {
        this.last = after.o.observation_ref;
        this.path.shift();
        const ok =
          this.path.length > 0 &&
          body(m, t.p, after.rows, m.actor.ink) &&
          body(m, t.q, after.rows, m.otherInk);
        if (!ok) this.done = true;
        return ok;
      },
    };
  }
}
