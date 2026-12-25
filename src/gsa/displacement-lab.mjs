import { point } from './plan-points.mjs';
// Match a solid polyomino with a hollow contour. Recover the pitch
// from the two bounding boxes. Check the actual signed boundary of
// each occupied cell so a missing corner stays free for another body.
import { parts } from './causal-relations.mjs';
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
function borderOf(rows, profile, p, n, W, ink) {
  const mask = new Set(profile),
    edges = [-W * n, W * n, -n, n];
  for (const off of profile) {
    const x = (p + off) % W,
      y = Math.floor((p + off) / W);
    for (let i = 0; i < 4; i++)
      if (!mask.has(off + edges[i])) {
        for (let j = 0; j < n; j++) {
          const dx = i < 2 ? j : i === 2 ? 0 : n - 1,
            dy = i < 2 ? (i === 0 ? 0 : n - 1) : j;
          if (rows[y + dy]?.[x + dx] !== ink) return false;
        }
      }
  }
  return true;
}
function readField(rows, figures, r, n) {
  const W = rows[0].length,
    H = rows.length;
  const at = (x, y) => y * W + x;
  const bodies = [],
    goal = at(r.x, r.y);
  const area = (n - 2) ** 2;
  for (const f of figures) {
    const { ink, size } = f,
      x = f.x - 1,
      y = f.y - 1,
      w = f.w + 2,
      h = f.h + 2;
    if (
      x < 0 ||
      y < 0 ||
      w % n ||
      h % n ||
      (x - r.x) % n ||
      (y - r.y) % n ||
      x + w > W ||
      y + h > H ||
      size < area / 2
    )
      continue;
    const profile = [];
    for (let dy = 0; dy < h; dy += n)
      for (let dx = 0; dx < w; dx += n) {
        let volume = 0;
        for (let j = 1; j < n - 1; j++)
          for (let i = 1; i < n - 1; i++) if (rows[y + dy + j][x + dx + i] === ink) volume++;
        if (volume * 2 >= area) profile.push(at(dx, dy));
      }
    if (!profile.length) continue;
    const p = at(x, y),
      offset = profile[0],
      border = rows[y + Math.floor(offset / W)][x + (offset % W)];
    if (border === ink || !borderOf(rows, profile, p, n, W, border)) continue;
    bodies.push({ ink, p, w, h, border, profile });
  }
  const targets = bodies.filter(
    (v) => v.ink === r.ink && v.w === r.w && v.h === r.h && borderOf(rows, v.profile, goal, n, W, v.ink),
  );
  if (targets.length !== 1 || bodies.length < 2 || bodies.length > 16) return;
  const active = targets[0],
    q = goal + active.profile[0] + W + 1;
  const floor = rows[Math.floor(q / W)][q % W];
  if (floor === r.ink || floor === active.border) return;
  const blocks = [active, ...bodies.filter((v) => v !== active && v.border === active.border)];
  if (blocks.length < 2) return;
  const walk = new Set(),
    gate = new Set(active.profile.map((v) => goal + v));
  for (let y = r.y % n; y <= H - n; y += n)
    for (let x = r.x % n; x <= W - n; x += n) {
      let ok = true;
      for (let i = 1; i < n - 1 && ok; i++)
        for (let j = 1; j < n - 1; j++)
          if (rows[y + j][x + i] !== floor) {
            ok = false;
            break;
          }
      if (ok) walk.add(at(x, y));
    }
  if ([...gate].some((x) => !walk.has(x))) return;
  for (const x of gate) walk.delete(x);
  const occupied = new Set();
  for (const b of blocks)
    for (const x of b.profile) {
      const v = b.p + x;
      if (occupied.has(v) || gate.has(v)) return;
      occupied.add(v);
      walk.add(v);
    }
  const dirs = [-n * W, n * W, -n, n];
  if (!dirs.some((k) => active.profile.every((v) => walk.has(goal + v + k) || gate.has(goal + v + k))))
    return;
  return { W, n, goal, walk, dirs, blocks, gate };
}
export function displacementField(rows) {
  const figures = parts(rows),
    matches = [];
  for (const r of figures) {
    if (r.w < 4 || r.h < 4 || r.size < r.w + r.h || r.size * 3 > r.w * r.h * 2) continue;
    const side = gcd(r.w, r.h);
    for (let n = side; n >= 4; n--)
      if (!(side % n)) {
        const m = readField(rows, figures, r, n);
        if (m) {
          matches.push(m);
          break;
        }
      }
  }
  if (matches.length === 1) return matches[0];
}
// Uniform-cost search over both selection and translation. Quotient out
// permutations of equally shaped obstacles, retaining the selected role.
export function displace(m, budget, limit = 210000, staticObstacles = false, control = undefined) {
  const shapes = new Map();
  for (let i = 1; i < m.blocks.length; i++) {
    const b = m.blocks[i],
      k = b.profile.join(',');
    if (!shapes.has(k)) shapes.set(k, []);
    shapes.get(k).push(i);
  }
  const groups = [...shapes.values()],
    key = ({ p, u }) =>
      String.fromCharCode(
        p[0],
        u < 0 ? 65535 : p[u],
        ...groups.flatMap((g) => g.map((i) => p[i]).sort((a, b) => a - b)),
      );
  // Re-entry after a peer, a refusal or an undo preserves the active
  // identity. Continuing a movement saves a separate selection command.
  const start = { p: control?.p ?? m.blocks.map((b) => b.p), u: control?.u ?? -1 };
  const dirs = m.dirs;
  function extract(s) {
    const result = [];
    while (s.prev) {
      const { p, u, d } = s;
      if (s.prev.u !== u)
        result.push({ p, u, d }, { p: s.prev.p, u, select: s.prev.p[u] + m.blocks[u].profile[0] });
      else result.push({ p, u, d });
      s = s.prev;
    }
    return result.reverse();
  }
  const bins = [[start]],
    best = new Map([[key(start), 0]]);
  for (let c = 0; c <= budget; c++) {
    for (const s of bins[c] ?? []) {
      if (s.p[0] === m.goal) return extract(s);
      if (c === budget || best.get(key(s)) < c) continue;
      const occupied = new Set();
      for (const [i, b] of m.blocks.entries()) for (const x of b.profile) occupied.add(s.p[i] + x);
      for (const [i, b] of m.blocks.entries()) {
        if (staticObstacles && i > 0) continue;
        const cost = c + (s.u === i ? 1 : 2);
        if (cost > budget) continue;
        for (const x of b.profile) occupied.delete(s.p[i] + x);
        for (const [j, k] of dirs.entries()) {
          if (control?.veto?.(s.p, i, j + 1)) continue;
          const x = s.p[i] + k;
          if (
            !b.profile.every((t) => (m.walk.has(x + t) || (!i && m.gate.has(x + t))) && !occupied.has(x + t))
          )
            continue;
          const p = s.p.slice();
          p[i] = x;
          const t = { p, u: i, d: j + 1, prev: s },
            id = key(t);
          if (best.get(id) <= cost) continue;
          if (best.size > limit) return;
          best.set(id, cost);
          (bins[cost] ??= []).push(t);
        }
        for (const x of b.profile) occupied.add(s.p[i] + x);
      }
    }
  }
}
export class DisplacementLab {
  constructor() {
    this.boundary();
  }
  boundary() {
    this.path = undefined;
    this.ref = undefined;
    this.m = undefined;
    this.done = false;
  }
  propose(b) {
    if (this.done || ![1, 2, 3, 4, 6].every((v) => b.o.available_action_refs.includes('ACTION' + v))) return;
    if (!this.m) {
      const m = displacementField(b.rows);
      if (!m) {
        this.done = true;
        return;
      }
      this.m = m;
      this.path = displace(m, b.left, undefined, this.fixed);
    }
    if (!this.path?.length || (this.ref && this.ref !== b.o.observation_ref)) {
      this.done = true;
      return;
    }
    const m = this.m,
      t = this.path[0],
      k = m.n >> 1;
    const command = t.d
      ? { action_ref: 'ACTION' + t.d, data: {} }
      : { action_ref: 'ACTION6', data: { x: (t.select % m.W) + k, y: Math.floor(t.select / m.W) + k } };
    return {
      command,
      rule: 'displacement-revision',
      cost: this.path.length,
      support: 24,
      operations: ['C01', 'S03', 'R03'],
      induction: {
        revision: {
          objective: m.goal,
          profile: m.blocks[0].profile,
          next: t,
          forecast: this.path.map((v) => v.d ?? point(v.select, m.W, m.n)),
        },
      },
      test: (after) => {
        this.path.shift();
        this.ref = after.o.observation_ref;
        for (const [i, p] of t.p.entries()) {
          const shape = m.blocks[i];
          if (
            !shape.profile.every((v) => {
              const q = p + v,
                x = q % m.W,
                y = Math.floor(q / m.W);
              let count = 0;
              for (let dy = 1; dy < m.n - 1; dy++)
                for (let dx = 1; dx < m.n - 1; dx++) if (after.rows[y + dy]?.[x + dx] === shape.ink) count++;
              return count * 2 >= (m.n - 2) ** 2;
            })
          ) {
            this.done = true;
            return false;
          }
        }
        if (!this.path.length) {
          this.done = true;
          return false;
        }
        return true;
      },
    };
  }
}
