import { point } from './plan-points.mjs';
// Paired sites can exchange a whole local configuration, including any
// attached agents. Infer gate groups by comparing the rim to floor symbols.
import {
  handleField,
  pose,
  motion,
  handles,
  turned,
  match,
  translate,
  assemble,
  walk,
} from './grasp-lab.mjs';
const tile = (rows, m, p) => {
  const x = p % m.w,
    y = (p / m.w) | 0;
  return rows.slice(y, y + m.n).flatMap((r) => r.slice(x, x + m.n));
};
const keys = (s) => [...s.a, ...s.b];
export function passageField(rows) {
  const m = handleField(rows, 1);
  if (!m) return;
  const { w, n, dx, dy } = m,
    center = (n * n) >> 1;
  const pair = [],
    plates = new Map(),
    gates = new Map();
  for (let y = dy; y + n <= rows.length; y += n)
    for (let x = dx; x + n <= w; x += n) {
      const p = y * w + x,
        a = tile(rows, m, p),
        ink = a[0],
        inside = a[center],
        ring = a[center + 1];
      if (
        ink !== m.back &&
        ink !== m.floor &&
        inside === ink &&
        ring !== ink &&
        ring !== m.floor &&
        [n - 1, n * n - n, n * n - 1].every((i) => a[i] === ink) &&
        [-n - 1, -n, -n + 1, -1, 1, n - 1, n, n + 1].filter((i) => a[center + i] === ring).length >= 6
      )
        pair.push(p);
      const corners = [0, n - 1, n * n - n, n * n - 1];
      if (
        ink !== m.back &&
        ink !== m.floor &&
        corners.every((i) => a[i] === ink) &&
        a[1] !== ink &&
        (a[center] === m.back || a[center] === m.floor) &&
        a[n] === a[1]
      ) {
        gates.set(p, [ink, a[1]]);
        m.walk.add(p);
        continue;
      }
      const core = a[center],
        arms = [-n, n, -1, 1].filter((d) => a[center + d] === core).length;
      if (core === m.body || m.inks.includes(core) || core === m.back || core === m.floor || arms < 3)
        continue;
      const rim = [n + 1, n * 2 - 2, n * (n - 2) + 1, n * (n - 1) - 2].map((i) => a[i]);
      const marker = rim.find(
        (c) =>
          !m.inks.includes(c) &&
          c !== core &&
          c !== m.back &&
          c !== m.floor &&
          rim.filter((v) => v === c).length >= 2,
      );
      if (marker != null) plates.set(p, [marker, core]);
    }
  if (pair.length !== 2 || !gates.size || !plates.size) return;
  m.aligned = true;
  m.pair = pair;
  m.gates = new Map(
    [...gates].map(([p, k]) => [p, [...plates].filter(([, v]) => v.join() === k.join()).map(([q]) => q)]),
  );
  m.plates = plates;
  if ([...m.gates.values()].some((v) => !v.length)) return;
  for (const p of plates.keys()) {
    if (!m.actors.includes(p) && tile(rows, m, p).filter((x) => x === m.body).length >= n * 2 - 1) {
      m.actors.push(p);
      for (const [i, b] of m.boxes.entries()) {
        const k = p - b;
        if (!m.deltas.includes(k) || m.grips.some((g) => g.i === i && g.k === k)) continue;
        const other = m.grips.find((g) => g.k === -k && g.i === i);
        if (other) m.grips.push({ ...other, k });
      }
    }
  }
  for (const [i, ink] of m.inks.entries()) {
    const p = m.boxes[i],
      k = m.attachments.get(p);
    const arms = m.grips.filter((g) => g.i === i);
    for (const g of arms)
      if (g.kind === 'linked' && pair.includes(p + g.k)) {
        const opposite = arms.find((h) => h.k === -g.k);
        if (opposite) g.kind = opposite.kind;
      }
    if (arms.filter((g) => g.kind === 'slide').length >= 2)
      m.force.set(ink, Math.min(m.actors.length, arms.length));
    if (k && arms.some((g) => g.k === k) && m.actors.includes(p + k))
      m.grips = m.grips.filter((g) => g.i !== i || g.k !== k);
  }
  m.valid = (s, t) => keys(t).every((v) => !m.gates.has(v) || (permitted(m, s, v) && permitted(m, t, v)));
  return m;
}
function permitted(m, s, p) {
  const occupied = keys(s),
    group = m.gates.get(p);
  return (
    !group ||
    (m.requireAll === false
      ? group.some((q) => occupied.includes(q))
      : group.every((q) => occupied.includes(q)))
  );
}
export function exchange(m, s) {
  const [p, q] = m.pair,
    occupants = keys(s);
  const at = (x) => {
    if (m.pair.includes(x)) return x;
    const g = handles(m, s).find((g) => s.b[g.i] + g.k === x && m.pair.includes(s.b[g.i]));
    return g ? s.b[g.i] : undefined;
  };
  const move = (x) => (at(x) === p ? x + q - p : at(x) === q ? x + p - q : x);
  if (!occupants.some((x) => m.pair.includes(x))) return;
  const t = { ...s, a: s.a.map(move), b: s.b.map(move) },
    all = keys(t);
  if (new Set(all).size !== all.length || all.some((x) => !m.walk.has(x) || !permitted(m, s, x))) return;
  if (handles(m, t).some((g) => t.b.includes(t.b[g.i] + g.k))) return;
  return t;
}
function shift(m, s, d) {
  let t = motion(m, s, d);
  if (d === 5 && keys(s).some((p) => m.pair.includes(p))) t = exchange(m, t ?? s);
  if (!t) return;
  if (keys(t).some((v) => !permitted(m, s, v) || !permitted(m, t, v))) return;
  return t;
}
const signature = (s) =>
  String.fromCharCode(s.u, ...s.a, ...s.b, ...s.r, ...s.extra.flatMap((g) => [g.i, g.k]));
function measure(m) {
  const team = m.inks.map((c) => m.force.get(c) ?? 1);
  const tables = m.goals.map((g) =>
    m.inks.map((ink, i) => {
      if (ink !== g.ink) return;
      const grips = m.grips.filter((h) => h.i === i);
      const missing = m.attachments.get(m.boxes[i]);
      if (missing && !grips.some((g) => g.k === missing))
        grips.push({ k: missing, kind: m.tools.get(m.boxes[i]) ?? 'draw' });
      const walk = (open) => {
        const legal = (p) => m.walk.has(p) && (open || !m.gates.has(p));
        const d = new Map(),
          queue = [];
        const add = (p, r, v) => {
          const key = p * 4 + r;
          if (!d.has(key)) {
            d.set(key, v);
            queue.push({ q: p, r, dist: v });
          }
        };
        for (let r = 0; r < 4; r++) add(g.p, r, 0);
        for (const { q, r, dist } of queue) {
          for (const k of m.deltas) {
            const p = q - k;
            if (!legal(p) || d.has(p * 4 + r)) continue;
            const usable = grips
              .map((g) => ({ ...g, k: turned(m, g.k, r) }))
              .filter((h) => legal(p + h.k) && legal(q + h.k) && match(h, k));
            if (usable.length >= team[i]) add(p, r, dist + 1);
          }
          if (m.pair.includes(q)) for (const p of m.pair) add(p, r, dist + 1);
          if (m.turns.has(q)) add(q, (r + 3) % 4, dist + 1);
        }
        return d;
      };
      return { full: walk(true), local: walk(false) };
    }),
  );
  const cache = new Map();
  return (s) => {
    const key = String.fromCharCode(...s.b, ...s.r);
    if (cache.has(key)) return cache.get(key);
    function assign(i, used) {
      if (i === m.goals.length) return { cost: 0, cross: 0 };
      let best = { cost: Infinity, cross: 0 };
      for (const [j, p] of s.b.entries()) {
        const info = tables[i][j],
          k = p * 4 + s.r[j];
        if (used & (1 << j) || !info?.full.has(k)) continue;
        const { cost: other, cross } = assign(i + 1, used | (1 << j)),
          cost = other + info.full.get(k) * team[j];
        if (cost < best.cost) best = { cost, cross: Math.max(cross, info.local.has(k) ? 0 : team[j]) };
      }
      return best;
    }
    const v = assign(0, 0);
    cache.set(key, v);
    return v;
  };
}
function* stages(m, s) {
  const occupied = keys(s);
  for (const x of translate(m, s)) {
    if (x.d === 5) continue;
    const steps = assemble(m, s, x);
    if (steps) yield steps;
  }
  for (const p of [...m.plates.keys(), ...m.pair])
    if (!occupied.includes(p)) {
      for (const u of s.a.keys()) {
        const steps = walk(m, s, u, (x) => x === p);
        if (steps?.length) yield steps;
      }
    }
}
function groupSignature(m, s) {
  return String.fromCharCode(
    ...s.b,
    ...s.r,
    ...s.a.map((p) => (m.pair.includes(p) || m.plates.has(p) ? p : 0)),
    ...s.extra.flatMap((g) => [g.i, g.k]),
  );
}
// Re-schedule a feasible sequence of load effects. Do not freeze the
// selected agent or the walks between two effects. Boarding a waiting
// carrier early may eliminate a long return trip after the next exchange.
export function tighten(m, start, proposal, budget) {
  const phases = [];
  let before = start;
  for (const x of proposal) {
    if (x.d === 5 || x.to.b !== before.b) phases.push(x);
    before = x.to;
  }
  let frontier = [{ s: start, path: [] }];
  for (const [j, phase] of phases.entries()) {
    const states = new Map();
    function add(s, path) {
      const id = signature(s);
      if (path.length + phases.length - j - 1 > budget || states.get(id)?.path.length <= path.length) return;
      states.set(id, { s, path });
    }
    for (const v of frontier) {
      const { s, path } = v;
      const move =
        phase.d === 5
          ? undefined
          : [...translate(m, s)].find((x) => x.d === phase.d && x.v.b.join() === phase.to.b.join());
      if (phase.d !== 5 && !move) continue;
      const staging = handles(m, s)
        .filter((g) => m.pair.includes(s.b[g.i]) && g.i !== move?.i)
        .map((g) => s.b[g.i] + g.k);
      const options = new Set(staging);
      if (move) for (const p of move.team) options.add(p);
      const approaches = new Map();
      function tryFrom(t, steps, depth) {
        if (path.length + steps.length >= budget) return;
        const id = signature(t);
        if (approaches.get(id) <= steps.length) return;
        approaches.set(id, steps.length);
        if (!move) {
          const to = shift(m, t, 5);
          if (to && to.b.join() === phase.to.b.join() && to.r.join() === phase.to.r.join())
            add(to, [...path, ...steps, { d: 5, to }]);
        } else {
          const actions = assemble(m, t, move);
          if (actions) add(actions.at(-1).to, [...path, ...steps, ...actions]);
        }
        if (depth === 0) return;
        for (const goal of options)
          if (!t.a.includes(goal) && m.walk.has(goal))
            for (const u of t.a.keys()) {
              if (options.has(t.a[u])) continue;
              const actions = walk(m, t, u, (p) => p === goal);
              if (!actions?.length) continue;
              tryFrom(actions.at(-1).to, [...steps, ...actions], depth - 1);
            }
      }
      tryFrom(s, [], move ? 1 : 2);
    }
    frontier = [...states.values()].sort((a, b) => a.path.length - b.path.length).slice(0, 36);
    if (!frontier.length) return;
  }
  return frontier[0].path;
}
export function relay(m, start, budget, limit = 4000, compact = true) {
  const encode = (t) => (compact ? groupSignature(m, t) : signature(t));
  const score = measure(m),
    queue = [],
    seen = new Map();
  let low = 0,
    count = 0;
  function add(t, path) {
    const id = encode(t);
    if (seen.get(id) <= path.length) return;
    const { cost, cross } = score(t);
    if (!Number.isFinite(cost) || path.length > budget) return;
    seen.set(id, path.length);
    let pressure = 0;
    for (const p of m.plates.keys()) if (keys(t).includes(p)) pressure++;
    const shortage = Math.max(0, cross + m.plates.size - m.actors.length);
    const ballast = t.b.filter((p) => m.plates.has(p)).length;
    const busy = Math.max(0, shortage - ballast);
    const approach =
      busy && cross
        ? Math.min(
            7,
            ...t.b.flatMap((p, i) =>
              m.force.has(m.inks[i])
                ? []
                : [...m.plates.keys()].map(
                    (q) =>
                      (Math.abs((p % m.w) - (q % m.w)) +
                        Math.abs(Math.floor(p / m.w) - Math.floor(q / m.w))) /
                      m.n,
                  ),
            ),
          )
        : 0;
    const n =
      cost === 0
        ? 0
        : approach * 12 + path.length + cost * 6 + (cross ? 10 * (m.plates.size - pressure) + busy * 42 : 0);
    (queue[n] ??= []).push({ t, path });
    count++;
    low = Math.min(low, n);
  }
  add(start, []);
  while (count && seen.size < limit) {
    while (!queue[low]?.length) low++;
    const { t, path } = queue[low].pop();
    count--;
    if (seen.get(encode(t)) < path.length) continue;
    if (score(t).cost === 0) return path;
    if (path.length >= budget) continue;
    const trans = shift(m, t, 5);
    if (trans) add(trans, [...path, { to: trans, d: 5 }]);
    if (compact) {
      for (const steps of stages(m, t))
        if (steps.length + path.length <= budget) add(steps.at(-1).to, [...path, ...steps]);
      continue;
    }
    for (const u of t.a.keys()) {
      const active = t.u === u ? t : { ...t, u };
      if (active !== t && path.length + 1 >= budget) continue;
      for (let d = 1; d <= 4; d++) {
        const to = shift(m, active, d);
        if (!to) continue;
        const moves = active === t ? [...path] : [...path, { to: active, select: u }];
        moves.push({ to, d });
        add(to, moves);
      }
    }
  }
}
function build(m, start, budget) {
  if (!m.turns.size && !m.attachments.size) {
    const direct = relay(m, start, budget, 36000, false);
    if (direct) return direct;
  }
  const proposal = relay(m, start, budget + Math.floor(budget / 2), 1500);
  if (proposal?.length <= budget) return proposal;
  if (proposal) m.beforeSchedule = proposal.length;
  if (proposal) return tighten(m, start, proposal, budget);
}
const agrees = (m, s, rows) =>
  s.a.every(
    (p) =>
      tile(rows, m, p).filter((x) => x === m.body).length >=
      (m.gates.has(p) ? m.n - 1 : m.plates.has(p) ? m.n : m.n * 2 - 1),
  ) &&
  s.b.every(
    (p, i) =>
      tile(rows, m, p).filter((v) => v === m.inks[i]).length >=
      (m.gates.has(p) || m.plates.has(p) ? m.n : 4 * (m.n - 1) - 1),
  );
// Only a partly pressed group discriminates 'any' from 'all'. Read the
// exposed centre of each unoccupied bridge. Ambiguous colours abstain.
export function condition(m, s, rows) {
  const occupied = keys(s),
    observed = new Set();
  for (const [p, group] of m.gates) {
    if (occupied.includes(p)) continue;
    const k = group.filter((q) => occupied.includes(q)).length;
    if (!k || k === group.length) continue;
    const core = tile(rows, m, p)[(m.n * m.n) >> 1];
    if (core === m.floor) observed.add(false);
    if (core === m.back) observed.add(true);
  }
  return observed.size === 1 ? [...observed][0] : undefined;
}
export class PassageLab {
  constructor() {
    this.boundary();
  }
  boundary() {
    this.m = undefined;
    this.path = [];
    this.done = false;
    this.ref = undefined;
  }
  propose(b) {
    if (this.done || ![1, 2, 3, 4, 5, 6].every((d) => b.o.available_action_refs.includes('ACTION' + d)))
      return;
    if (!this.m) {
      const m = passageField(b.rows);
      if (!m) {
        this.done = true;
        return;
      }
      this.m = m;
      this.s = pose(m);
      this.prior = !this.fresh && this.conjunction != null && [...m.gates.values()].some((g) => g.length > 1);
      m.requireAll = this.prior ? this.conjunction : false;
    }
    if (this.ref && this.ref !== b.o.observation_ref) {
      this.done = true;
      return;
    }
    const m = this.m,
      s = this.s;
    if (!this.path.length) this.path = build(m, s, b.left) ?? [];
    if (!this.path.length) {
      this.done = true;
      return;
    }
    const step = this.path[0],
      t = step.to;
    const p = t.a[t.u],
      x = (p % m.w) + (m.n >> 1),
      y = Math.floor(p / m.w) + (m.n >> 1);
    const command = step.d
      ? { action_ref: 'ACTION' + step.d, data: {} }
      : { action_ref: 'ACTION6', data: { x, y } };
    return {
      command,
      rule: 'passage-revision',
      cost: this.path.length,
      support: 26,
      operations: ['C01', 'S03', 'R03'],
      induction: {
        revision: {
          objective: 'exchange carriers and keep bridges open',
          before: s,
          next: t,
          prior: this.prior,
          beforeSchedule: m.beforeSchedule,
          guard: m.requireAll ? 'all' : 'any',
          sites: [...m.gates],
          forecast: this.path.map((v) => v.d ?? point(v.to.a[v.to.u], m.w, m.n)),
        },
      },
      test: (after) => {
        this.ref = after.o.observation_ref;
        this.path.shift();
        if (!agrees(m, t, after.rows) || !this.path.length) {
          this.done = true;
          return false;
        }
        this.s = t;
        if (!this.fixed) {
          const all = condition(m, t, after.rows);
          if (all != null) {
            this.conjunction = all;
            if (m.requireAll !== all) {
              m.requireAll = all;
              this.path = [];
              return false;
            }
          }
        }
        return true;
      },
    };
  }
}
