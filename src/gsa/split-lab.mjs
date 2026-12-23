import { point } from './plan-points.mjs';
// Look for two equal tokens on opposite sides of a partition and
// smaller tokens inset into the same floor. A secondary role may
// have its own mode of control, entered and left by pointing.
import { parts } from './causal-relations.mjs';
function pixels(m, p, rows) {
  const x = p % m.w,
    y = Math.floor(p / m.w);
  return rows.slice(y, y + m.n).flatMap((r) => r.slice(x, x + m.n));
}
function sketch(rows, aa) {
  const w = rows[0].length,
    [a, b] = aa.sort((a, b) => a.x - b.x),
    n = a.w;
  if ((a.y - b.y) % n || Math.abs(a.x + b.x + n - w) > 1 || (b.x - a.x) % n) return;
  const left = rows[a.y][0],
    right = rows[a.y][w - 1];
  if (left === right || left === a.ink || right === a.ink) return;
  const pair = aa.map((t) => t.x + w * t.y);
  const m = {
    pair,
    w,
    n,
    ink: a.ink,
    small: [],
    open: new Set(),
    danger: new Set(),
    dirs: [-n * w, n * w, -n, n],
  };
  const tiles = new Map(),
    votes = new Map();
  for (let y = a.y % n; y <= rows.length - n; y += n)
    for (let x = a.x % n; x <= w - n; x += n) {
      const p = x + w * y,
        vals = pixels(m, p, rows);
      tiles.set(p, vals);
      if (vals.every((v) => v === vals[0]) && ![a.ink, left, right].includes(vals[0]))
        votes.set(vals[0], 1 + (votes.get(vals[0]) ?? 0));
    }
  m.floor = [...votes].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (m.floor == null || votes.get(m.floor) < 5) return;
  for (const [p, vals] of tiles) {
    const rest = vals.filter((v) => v !== m.floor);
    if (pair.includes(p) || !rest.length) m.open.add(p);
    else if (rest.length < vals.length) {
      const first = rest[0];
      if (
        rest.every((v) => v === first) &&
        ![a.ink, left, right].includes(first) &&
        n >= 3 &&
        vals.every((v, i) => (v === first) === (i % n > 0 && i % n < n - 1 && i >= n && i < n * n - n))
      ) {
        m.open.add(p);
        m.small.push(p);
      } else if (vals.every((v, i) => v === vals[((i % n) + Math.floor(i / n)) % 2]) && vals[0] !== vals[1])
        m.danger.add(p);
    }
  }
  switches(m, tiles, [a.ink, left, right]);
  if (m.small.length > 8) return;
  return m;
}
export function splitWorld(rows) {
  const groups = new Map();
  for (const t of parts(rows)) {
    if (t.w !== t.h || t.size !== t.w * t.w || t.w < 3) continue;
    const k = t.w + ',' + t.ink;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(t);
  }
  const found = [...groups.values()]
    .filter((q) => q.length === 2)
    .map((q) => sketch(rows, q))
    .filter(Boolean);
  if (found.length === 1) return found[0];
  const aligned = found.filter((t) => Math.floor(t.pair[0] / t.w) === Math.floor(t.pair[1] / t.w));
  if (aligned.length === 1) return aligned[0];
}
function switches(m, tiles, wall) {
  const seen = new Set(),
    gate = new Map(),
    press = new Map(),
    groups = new Map();
  for (const [p, vals] of tiles) {
    if (seen.has(p) || m.open.has(p) || wall.includes(vals[0]) || !vals.every((x) => x === vals[0])) continue;
    const ink = vals[0],
      line = [p];
    seen.add(p);
    for (const t of line)
      for (const k of m.dirs) {
        const x = t + k;
        if (!seen.has(x) && tiles.get(x)?.every((v) => v === ink)) {
          seen.add(x);
          line.push(x);
        }
      }
    if (!groups.has(ink)) groups.set(ink, []);
    groups.get(ink).push(line);
  }
  for (const [ink, clusters] of groups) {
    if (!clusters.some((line) => line.length === 1) || !clusters.some((line) => line.length >= 2)) continue;
    for (const line of clusters)
      for (const p of line) {
        if (line.length === 1) {
          press.set(p, ink);
          m.open.add(p);
        } else gate.set(p, ink);
      }
  }
  m.gate = gate;
  m.press = press;
}
function* meetings(m, blocked) {
  const q = [{ p: m.pair, path: [] }],
    seen = new Set([m.pair.join()]);
  for (const { p, path } of q) {
    for (let i = 0; i < 4; i++) {
      const step = p.map((v, j) => v + m.dirs[j && i > 1 ? 5 - i : i]);
      if (step.some((x) => m.danger.has(x))) continue;
      const to = step.map((v, j) =>
        (m.open.has(v) || (m.gate.has(v) && p.some((q) => m.press.get(q) === m.gate.get(v)))) &&
        !blocked.has(v)
          ? v
          : p[j],
      );
      const key = to.join();
      if (seen.has(key)) continue;
      seen.add(key);
      const next = [...path, { d: i + 1, p: to }];
      if (to[0] === to[1]) yield next;
      else q.push({ p: to, path: next });
    }
  }
}
function clear(m, path) {
  // Start with the unoccupied corridor, then evacuate only the insets
  // on that path. Preserve sites that block an attempted move of a twin.
  const forbidden = new Set([...m.pair, ...path.flatMap((s) => s.p)]);
  const blocked = new Set(m.small);
  const done = new Set();
  let best;
  function place(options) {
    if (best && options.length >= best.length) return;
    const key = [...blocked].sort().join();
    if (done.size >= 500 || done.has(key)) return;
    const units = [...blocked].filter((x) => forbidden.has(x));
    if (!units.length) {
      best = options;
      return;
    }
    done.add(key);
    for (const p of units) {
      const walks = new Map([[p, []]]);
      for (const [v, walk] of walks)
        for (const [i, k] of m.dirs.entries()) {
          const x = v + k;
          if (walks.has(x) || !m.open.has(x) || blocked.has(x) || m.pair.includes(x)) continue;
          const moved = [...walk, { d: i + 1, unit: x, p: m.pair }];
          walks.set(x, moved);
          if (forbidden.has(x)) continue;
          blocked.delete(p);
          blocked.add(x);
          place([...options, { select: p, unit: p, p: m.pair }, ...moved]);
          blocked.delete(x);
          blocked.add(p);
        }
    }
  }
  place([]);
  if (best?.length) best.push({ select: m.pair[0], p: m.pair });
  return best;
}
function* staging(m, p, blocked) {
  const paths = new Map([[p, []]]);
  for (const [v, prefix] of paths)
    for (const [i, k] of m.dirs.entries()) {
      const x = v + k;
      if (paths.has(x) || !m.open.has(x) || blocked.has(x) || m.pair.includes(x)) continue;
      const route = [...prefix, { d: i + 1, unit: x, p: m.pair }];
      paths.set(x, route);
      yield { x, route };
    }
}
function brace(m, budget) {
  let best;
  for (const p of m.small) {
    const fixed = new Set(m.small.filter((x) => x !== p));
    for (const { x, route } of staging(m, p, fixed)) {
      if (route.length + 3 > (best?.length ?? budget)) break;
      // Deliberately blocking one half can change the relative phase.
      const path = meetings(m, new Set([...fixed, x])).next().value;
      if (path && path.length + route.length + 2 <= (best?.length ?? budget)) {
        best = [{ select: p, unit: p, p: m.pair }, ...route, { select: m.pair[0], p: m.pair }, ...path];
      }
    }
  }
  return best;
}
// A stationary secondary object can hold a primary one against a
// switch. In return, the resting pair may let that object cross a gate.
export function interleaved(m, budget, limit = 350000) {
  const cells = [...m.open, ...m.gate.keys()],
    n = cells.length;
  if (n > 200 || m.small.length !== 1) return;
  const ids = new Map(cells.map((p, j) => [p, j]));
  const moves = cells.map((v) => m.dirs.map((k) => (m.danger.has(v + k) ? -2 : (ids.get(v + k) ?? -1))));
  const tiles = cells.map((x) => m.gate.get(x));
  const weights = cells.map((x) => m.press.get(x));
  const key = (a, b, u, mode) => ((a * n + b) * n + u) * 2 + mode;
  const src = key(...m.pair.map((x) => ids.get(x)), ids.get(m.small[0]), 0);
  const entries = new Map([[src, null]]);
  let left = budget;
  const unpack = (x) => [Math.floor(x / 2 / n / n), Math.floor(x / 2 / n) % n, Math.floor(x / 2) % n, x % 2];
  function decode(k) {
    const steps = [];
    while (k !== src) {
      const { via, d } = entries.get(k);
      const [a, b, u, mode] = unpack(k);
      steps.push({
        d: d || undefined,
        p: [cells[a], cells[b]],
        unit: mode ? cells[u] : undefined,
        select: !d ? cells[mode ? u : a] : undefined,
      });
      k = via;
    }
    return steps.reverse();
  }
  let layer = [src];
  while (left-- > 0 && entries.size < limit && layer.length) {
    const next = [];
    for (const via of layer) {
      const [a, b, u, mode] = unpack(via);
      if (a === b) return decode(via);
      const allows = (x) =>
        x >= 0 && (tiles[x] == null || tiles[x] === weights[a] || tiles[x] === weights[b]);
      function add(k, d) {
        if (!entries.has(k)) {
          entries.set(k, { via, d });
          next.push(k);
        }
      }
      for (let i = 0; i < 4; i++) {
        if (mode) {
          const x = moves[u][i];
          if (allows(x) && x !== a && x !== b && weights[x] == null) add(key(a, b, x, mode), i + 1);
        } else {
          const v = moves[a][i],
            w = moves[b][i > 1 ? 5 - i : i];
          if (v === -2 || w === -2) continue;
          const x = allows(v) && v !== u ? v : a,
            y = allows(w) && w !== u ? w : b;
          if (x === y) {
            const id = key(x, y, u, mode);
            add(id, i + 1);
            return decode(id);
          }
          if (a !== x || b !== y) add(key(x, y, u, mode), i + 1);
        }
      }
      add(key(a, b, u, 1 - mode), 0);
    }
    layer = next;
  }
}
export function meet(m, budget, allow = true) {
  let best;
  const direct = meetings(m, new Set(m.small)).next().value;
  if (direct && direct.length <= budget) return direct;
  if (!allow || !m.small.length) return;
  for (const path of meetings(m, new Set())) {
    const route = clear(m, path);
    if (route && route.length + path.length <= budget && (!best || route.length + path.length < best.length))
      best = [...route, ...path];
  }
  return best ?? brace(m, budget) ?? (m.gate.size ? interleaved(m, budget) : undefined);
}
function revisePair(m, t, rows) {
  const prior = m.pair;
  const agrees = (p) => pixels(m, p, rows).every((v) => v === m.ink);
  if (t.p.every(agrees)) {
    m.pair = t.p;
    return true;
  }
  const i = t.d - 1;
  if (i > 1 && m.reverse == null) {
    const reverse = prior.map((v, j) => v + m.dirs[j ? i : 5 - i]);
    const twin = reverse.map((v, j) => (m.open.has(v) && !m.small.includes(v) ? v : prior[j]));
    if (twin.every(agrees) && twin.some((x, j) => x !== prior[j])) {
      m.reverse = true;
      m.pair = twin;
      return 'reverse';
    }
  }
  return false;
}
function check(m, t, rows) {
  if (t.unit == null) {
    m.selected = undefined;
    return revisePair(m, t, rows);
  }
  const inner = pixels(m, t.unit, rows);
  const marker = inner[m.n + 1];
  // A distant selection changes the inset, not its footprint.
  if (
    marker === m.floor ||
    !inner.every(
      (v, i) =>
        v === (i % m.n > 0 && i % m.n < m.n - 1 && i >= m.n && i < inner.length - m.n ? marker : m.floor),
    )
  )
    return false;
  if (t.select != null) m.selected = m.small.indexOf(t.select);
  if (m.selected == null || m.selected < 0) return false;
  m.small[m.selected] = t.unit;
  return true;
}
export class SplitLab {
  constructor() {
    this.boundary();
  }
  boundary() {
    this.m = undefined;
    this.done = false;
    this.path = [];
    this.ref = undefined;
  }
  propose(b) {
    if (this.done || ![1, 2, 3, 4, 6].every((d) => b.o.available_action_refs.includes('ACTION' + d))) return;
    if (!this.m) {
      const m = splitWorld(b.rows);
      if (!m || (!m.small.length && !m.gate.size)) {
        this.done = true;
        return;
      }
      this.m = m;
      this.path = meet(m, b.left, !this.fixed);
    }
    if (!this.path?.length || (this.ref && this.ref !== b.o.observation_ref)) {
      this.done = true;
      return;
    }
    const m = this.m,
      t = this.path[0],
      d = m.reverse && t.unit == null && t.d > 2 ? 7 - t.d : t.d,
      k = Math.floor(m.n / 2);
    const command = t.d
      ? { action_ref: 'ACTION' + d, data: {} }
      : { action_ref: 'ACTION6', data: { x: (t.select % m.w) + k, y: Math.floor(t.select / m.w) + k } };
    return {
      command,
      rule: 'split-revision',
      support: 25,
      cost: this.path.length,
      operations: ['C01', 'S03', 'R03'],
      induction: {
        revision: {
          objective: 'rendezvous',
          small: m.small.slice(),
          reversed: !!m.reverse,
          next: t,
          forecast: this.path.map((v) =>
            v.d == null ? point(v.select, m.w, m.n) : m.reverse && v.unit == null && v.d > 2 ? 7 - v.d : v.d,
          ),
        },
      },
      test: (after) => {
        this.path.shift();
        this.ref = after.o.observation_ref;
        const fits = check(m, t, after.rows);
        if (fits === 'reverse' && !this.fixed) {
          this.path = meet(m, after.left);
          return false;
        }
        if (!fits || !this.path.length) {
          this.done = true;
          return false;
        }
        return true;
      },
    };
  }
}
