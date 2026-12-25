// An inventory is a physical resource. When an item occupies the
// only slot, the location where it is set down is part of the plan.
import { readIntentions } from './strategy.mjs';
import { dirs } from './causal-relations.mjs';
const key = (x, y) => x + ',' + y;
const step = (p, d, n) => key(p.x + n * dirs[d][0], p.y + n * dirs[d][1]);
const square = (rows, node, n) => {
  const d = n >> 1;
  return rows.slice(node.y - d, node.y + d + 1).flatMap((r) => r.slice(node.x - d, node.x + d + 1));
};
function locate(rows, m) {
  const n = m.actor.w,
    body = square(m.rows, m.nodes.get(m.origin), n);
  const points = [...m.nodes]
    .filter(([, p]) => square(rows, p, n).every((v, i) => v === body[i]))
    .map(([k]) => k);
  return points.length === 1 ? points[0] : undefined;
}
function meter(rows, m, ink) {
  const bottom = Math.max(...[...m.nodes.values()].map((t) => t.y)) + (m.pitch >> 1) + 1;
  let best = 0;
  for (const r of rows.slice(bottom)) {
    let length = 0;
    for (const c of r) {
      length = c === ink ? length + 1 : 0;
      best = Math.max(best, length);
    }
  }
  return best;
}
function slots(m, rows) {
  const n = m.pitch,
    half = n >> 1,
    off = rows.at(-1)[0],
    slots = [];
  const top = Math.max(...[...m.nodes.values()].map((t) => t.y)) + n;
  for (let y = top; y < rows.length - half; y++)
    for (let x = half; x < rows[0].length - half; x++) {
      const v = square(rows, { x, y }, n),
        rim = v[1],
        center = rows[y][x];
      if (rim === center || rim === off) continue;
      if (
        !v.every((c, i) => {
          const dx = Math.abs((i % n) - half),
            dy = Math.abs(Math.floor(i / n) - half);
          if (dx === half && dy === half) return c === v[0];
          return c === (Math.max(dx, dy) === half ? rim : center);
        })
      )
        continue;
      slots.push({ x, y, rim, off, tint: v[0], full: center !== off });
    }
  return slots;
}
// Passive raster measurements also used by the general world learner.
export { slots as inventorySlots, square as inventoryPatch };
function inHand(m, rows) {
  return m.slots.filter((s) => square(rows, s, m.pitch).some((v) => v !== s.rim && v !== s.off));
}
export function inventory(m, rows, carried) {
  if (m.kind !== 'prepare') return;
  const n = m.pitch,
    items = [],
    locks = [],
    rest = [];
  const first = m.nodes.get(m.origin),
    wall = rows[first.y - (n >> 1)][first.x - (n >> 1)];
  const plain = [...m.nodes.values()].find(
    (p) => !m.actions.has(p.key) && p.key !== m.origin && !m.targets.includes(p.key),
  );
  if (!plain) return;
  const floor = rows[plain.y][plain.x];
  for (const [site] of m.actions) {
    const z = square(rows, m.nodes.get(site), n),
      glyph = z[n >> 1],
      mid = n >> 1;
    if (glyph !== wall && z.every((v, i) => (i % n === mid || Math.floor(i / n) === mid) === (v === glyph))) {
      rest.push({ site, ink: glyph });
      continue;
    }
    if (!z.includes(floor) && z.includes(wall) && new Set(z).size === 2)
      locks.push({ site, ink: z.find((v) => v !== wall), mask: z.map((t) => Number(t === wall)).join('') });
  }
  if (locks.length < 2 || locks.length > 6) return;
  const cells = slots(m, rows);
  if (!cells.length || cells.length > 4) return;
  for (const s of cells)
    if (s.full) {
      if (!carried || s.tint !== carried.tint) return;
      items.push({ ...carried, site: '*' });
    }
  // Negative space can specify a match even when the pigments differ.
  for (let y = first.y % n; y < Math.min(...cells.map((s) => s.y)) - n; y += n)
    for (let x = first.x % n; x < rows[0].length - (n >> 1); x += n) {
      if (y < n >> 1 || x < n >> 1) continue;
      const site = key(x, y),
        z = square(rows, { x, y }, n);
      if (!z.includes(floor)) continue;
      const ink = [...new Set(z)].find(
        (v) =>
          v !== floor && v !== wall && locks.some((l) => l.mask === z.map((t) => Number(t === v)).join('')),
      );
      if (ink === undefined) continue;
      const mask = z.map((t) => Number(t === ink)).join(''),
        tint = z.find((v) => v !== ink && v !== floor && v !== wall);
      if (!m.nodes.has(site)) m.nodes.set(site, { key: site, x, y });
      items.push({ site, ink, mask, tint, reusable: tint != null });
    }
  if (!items.length || items.length > 7) return;
  const match = locks.map((a) => items.flatMap((b, i) => (a.mask === b.mask ? [i] : [])));
  if (match.every((a) => !a.length)) return;
  const bar = rest.length && meter(rows, m, rest[0].ink);
  return { ...m, items, locks, match, rest, time: bar || Infinity, slots: cells };
}
// Earliest arrival dominates a later arrival with the same cargo,
// deposits, exhausted refills and unlocked doors. A novel refill is
// initially allowed to last the remaining budget. Its first actual
// increment is measured, then the entire suffix is recalculated.
export function handPlan(m, budget, boost, deposit = true, state) {
  const q = [
      { p: m.origin, where: m.items.map((t) => t.site), locks: 0, rest: 0, left: m.time, ...state, path: '' },
    ],
    seen = new Set();
  const previous = new Map();
  const doors = new Map(m.locks.map((v, i) => [v.site, i]));
  const chargers = new Map(m.rest.map((v, i) => [v.site, i]));
  const edges = new Map(
    [...m.nodes].map(([k, p]) => [
      k,
      [1, 2, 3, 4].map((d) => [step(p, d, m.pitch), d]).filter(([t]) => m.nodes.has(t)),
    ]),
  );
  function push(s, d, p, where = s.where, locks = s.locks, rest = s.rest, gain = 0) {
    const left = s.left - 1 + gain;
    if (left < 1 && !m.targets.includes(p)) return;
    const id = [p, where.join('|'), locks, rest].join('/');
    if (seen.has(id)) return;
    seen.add(id);
    const next = { p, where, locks, rest, path: s.path + d, left };
    previous.set(next, s);
    q.push(next);
  }
  for (const s of q) {
    if (seen.size > 220000) break;
    if (m.targets.includes(s.p)) {
      const steps = [];
      for (let t = s; previous.has(t); t = previous.get(t)) steps.unshift(t);
      return steps;
    }
    if (s.path.length >= budget) continue;
    const hands = s.where.flatMap((p, i) => (p === '*' ? [i] : [])),
      there = s.where.indexOf(s.p);
    if (there >= 0 && hands.length < m.slots.length)
      push(
        s,
        5,
        s.p,
        s.where.map((p, i) => (i === there ? '*' : p)),
      );
    if (deposit && hands.length && there < 0 && edges.get(s.p).length >= 2) {
      push(
        s,
        5,
        s.p,
        s.where.map((p, i) => (i === hands.at(-1) ? s.p : p)),
      );
    }
    for (const [p, d] of edges.get(s.p)) {
      const gate = doors.get(p),
        fuel = chargers.get(p);
      let locks = s.locks,
        rest = s.rest,
        where = s.where,
        gain = 0;
      if (gate != null && !(locks & (1 << gate))) {
        const hand = hands.find((i) => m.match[gate].includes(i));
        if (hand == null) continue;
        where = s.where.map((p, i) => (i === hand && !m.items[i].reusable ? '-' : p));
        locks |= 1 << gate;
      }
      if (fuel != null && !(rest & (1 << fuel))) {
        rest |= 1 << fuel;
        gain = boost;
      }
      push(s, d, p, where, locks, rest, gain);
    }
  }
}
export class ResourceLab {
  boundary() {
    this.done = false;
    this.model = undefined;
    this.path = [];
    this.last = undefined;
    this.updated = false;
    if (this.fresh) {
      this.kept = undefined;
      this.boost = undefined;
    }
  }
  propose(b) {
    if (this.done || ![1, 2, 3, 4, 5].every((d) => b.o.available_action_refs.includes('ACTION' + d))) return;
    if (!this.model) {
      const candidates = readIntentions(b.rows);
      const m = candidates.length === 1 && inventory(candidates[0], b.rows, this.kept);
      if (!m) {
        this.done = true;
        return;
      }
      this.model = m;
      this.path = handPlan(m, b.left, this.boost ?? b.left, !this.fixed);
      if (!this.path?.length) {
        this.done = true;
        return;
      }
    }
    const m = this.model;
    if (!this.path.length || (this.last && this.last !== b.o.observation_ref)) {
      this.done = true;
      return;
    }
    const s = this.path[0],
      d = Number(s.path.at(-1));
    const record = {
      laws: ['limited storage', 'complementary contours'],
      objective: 'unlock before depletion',
      prior: m.items.some((v) => v.site === '*'),
      options: m.locks.map((v, i) => [v.site, m.match[i].map((j) => m.items[j].site)]),
      forecast: this.path.map((t) => Number(t.path.at(-1))),
      next: s.p,
      inventory: s.where,
      capacity: m.slots.length,
      expectedRefill: this.boost ?? null,
      remaining: Number.isFinite(s.left) ? s.left : null,
      unlocked: s.locks,
      updated: this.updated,
      target: this.path.at(-1).p,
    };
    return {
      rule: 'resource-revision',
      command: { action_ref: 'ACTION' + d, data: {} },
      cost: this.path.length,
      support: 26,
      operations: ['C01', 'S03', 'R03'],
      induction: { revision: record },
      test: (after) => {
        this.last = after.o.observation_ref;
        this.path.shift();
        const held = s.where.flatMap((p, i) => (p === '*' ? [m.items[i]] : []));
        if (
          locate(after.rows, m) !== s.p ||
          !this.path.length ||
          inHand(m, after.rows).length !== held.length
        ) {
          this.done = true;
          return false;
        }
        this.kept = held.find((t) => t.reusable);
        if (Number.isFinite(s.left)) {
          const left = meter(after.rows, m, m.rest[0].ink),
            spent = meter(b.rows, m, m.rest[0].ink) - 1;
          if (left > spent) this.boost = left - spent;
          if (left !== s.left) {
            if (this.fixed) {
              this.done = true;
              return false;
            }
            this.path = handPlan(m, b.left - 1, this.boost ?? b.left, true, { ...s, left }) ?? [];
            this.updated = true;
            return false;
          }
        }
        return true;
      },
    };
  }
}
