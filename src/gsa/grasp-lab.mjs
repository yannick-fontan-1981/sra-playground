import { point } from './plan-points.mjs';
// Directional grips. Recover the common lattice from hollow targets,
// then compare shapes in the local frame of a potential contact.
import { parts } from './causal-relations.mjs';
// All dimensions and palettes are inferred within the current episode.
const four = [1, 2, 3, 4];
const xy = (p, w) => [p % w, Math.floor(p / w)];
function pixels(rows, m, p) {
  const [x, y] = xy(p, m.w);
  return rows.slice(y, y + m.n).flatMap((v) => v.slice(x, x + m.n));
}
function mode(a) {
  const f = new Map();
  for (const c of a) f.set(c, (f.get(c) ?? 0) + 1);
  let best,
    n = 0;
  for (const [k, v] of f)
    if (v > n) {
      n = v;
      best = k;
    }
  return best;
}
function contacts(m, p, unit, tiles, who) {
  const { n } = m,
    c = n >> 1;
  const result = [];
  for (let d = 0; d < 4; d++) {
    const k = m.deltas[d],
      q = p + k,
      t = tiles.get(q);
    if (!t || m.boxes.includes(q)) continue;
    const bit = m.actors.includes(q);
    const mark = (i) => (bit ? t[i] !== m.body && t[i] !== m.floor && t[i] !== m.back : t[i] === unit);
    const tab = [];
    for (let u = 0; u < c; u++)
      for (let v = -c; v <= c; v++) {
        const a = d === 0 ? n - 1 - u : d === 1 ? u : v + c,
          b = d === 2 ? n - 1 - u : d === 3 ? u : v + c;
        if (mark(a * n + b)) tab.push([u, v]);
      }
    if (m.goals.some((t) => t.p === q && t.ink === unit)) {
      const barb = tab.filter(([u, v]) => u === 1 && Math.abs(v) < 2).length;
      tab.length = 0;
      if (barb === 3) tab.push([0, 0], [1, 0], [1, 1], [1, -1]);
      if (barb === 2) tab.push([0, -1], [1, -1], [0, 1], [1, 1]);
      if (barb === 1) tab.push([0, 0], [1, 0]);
    }
    if (tab.every(([, v]) => Math.abs(v) === c)) continue;
    if (!tab.some(([u]) => !u) || tab.length >= c * n) continue;
    const base = tab.filter(([u]) => u === 0).length;
    // Compare the width of the neck at the body with that of the end.
    const kind =
      base === 2 && m.turns.has(q)
        ? 'push'
        : base === 1
          ? m.turns.has(q) && tab.some(([u, v]) => v !== 0)
            ? 'draw'
            : tab.length <= c
              ? 'slide'
              : 'draw'
          : base === 2 && tab.length === 4
            ? 'push'
            : 'linked';
    result.push({ k, kind, i: who });
  }
  return result;
}
function bind(rows, rings, allowSockets, partial) {
  const n = rings[0].w,
    w = rows[0].length,
    dx = rings[0].x % n,
    dy = rings[0].y % n,
    back = rows[0][0];
  const c = n >> 1,
    center = c * n + c;
  const floor = mode(rings.map((t) => rows[t.y + c][t.x + c]));
  if (floor === back) return;
  const m = {
    turns: new Map(),
    attachments: new Map(),
    tools: new Map(),
    force: new Map(),
    w,
    n,
    dx,
    dy,
    floor,
    back,
    deltas: [-n * w, n * w, -n, n],
    walk: new Set(),
    goals: [],
    boxes: [],
    inks: [],
    actors: [],
    grips: [],
  };
  const tiles = new Map(),
    candidates = [];
  const palette = new Set(rings.map((t) => t.ink));
  // Occlusion: a grip can cross the rim, and a cursor may cover
  // everything but the four corners of a target.
  for (let y = dy; y + n <= rows.length; y += n)
    for (let x = dx; x + n <= w; x += n) {
      const a = pixels(rows, m, x + y * w),
        ink = a[0];
      if (
        ink !== floor &&
        ink !== back &&
        a[center] === floor &&
        [n - 1, n * n - n, n * n - 1].every((i) => a[i] === ink) &&
        a.filter((k) => k === ink).length >= n * 2
      )
        palette.add(ink);
    }
  for (let y = dy; y + n <= rows.length; y += n)
    for (let x = dx; x + n <= w; x += n) {
      const p = x + y * w,
        a = pixels(rows, m, p),
        ink = mode(a);
      tiles.set(p, a);
      if (ink === back) continue;
      m.walk.add(p);
      if (ink === floor) continue;
      if (
        palette.has(ink) &&
        a[center] === floor &&
        a.filter((t) => t === floor).length >= (n - 2) * (n - 3) &&
        a.filter((t) => t === ink).length >= n * 2
      ) {
        m.goals.push({ p, ink });
        continue;
      }
      const corners = [0, n - 1, n * n - n, n * n - 1];
      const present=corners.filter(i=>a[i]===ink).length;
      if ((present===4||partial&&present===3&&a[center]===ink) && palette.has(ink)) {
        if(present===3)(m.partial??=[]).push(p);
        if (
          a[center] !== ink &&
          [-1, 1, n, -n].every((d) => a[center + d] === a[center]) &&
          a.filter((t) => t === a[center]).length === 5
        ) {
          m.goals.push({ p, ink });
          continue;
        }
        m.boxes.push(p);
        m.inks.push(ink);
        if (a[center] !== ink && a.filter((v) => v === a[center]).length === (n - 2) ** 2) {
          m.goals.push({ p, ink });
          continue;
        }
      }
      if (corners.every((i) => a[i] === ink)) {
        const mark = mode(a.filter((v) => v !== ink)),
          count = a.filter((t) => t === mark).length;
        if (count !== 4 && count !== 2) continue;
        if (a[center] === mark) {
          const axis = [-n, n, -1, 1].findIndex((d) => {
            const side = Math.abs(d) === 1 ? n : 1;
            return [-side, 0, side].every((t) => a[center + d + t] === mark);
          });
          if (axis >= 0) m.attachments.set(p, m.deltas[axis]);
          else if (count === 2) {
            const j = [-n, n, -1, 1].findIndex((d) => a[center + d] === mark);
            if (j >= 0) {
              m.attachments.set(p, m.deltas[j]);
              m.tools.set(p, 'slide');
            }
          }
        } else if (count === 4) {
          const u = [-n, n, -1, 1].findIndex((d) => {
            const side = Math.abs(d) === 1 ? n : 1;
            return [-side, side].every((t) => a[center + t] === mark && a[center + t + d] === mark);
          });
          if (u >= 0) {
            m.attachments.set(p, m.deltas[u]);
            m.tools.set(p, 'push');
          } else if (a[n + 1] === mark) m.turns.set(p, 1);
        }
      }
      if (corners.every((i) => a[i] !== ink) && a.filter((z) => z === ink).length >= (n * n) / 2)
        candidates.push({ p, ink, selected: a[center] !== ink });
    }
  for (const t of candidates) {
    const a = tiles.get(t.p);
    if (
      palette.has(a[0]) &&
      [n - 1, n * n - n, n * n - 1].every((i) => a[i] === a[0]) &&
      !m.goals.some((g) => g.p === t.p)
    )
      m.goals.push({ p: t.p, ink: a[0] });
  }
  if (!m.boxes.length || m.goals.length > m.boxes.length || m.boxes.length > 10) return;
  if (
    m.goals.some(
      (t) => m.inks.filter((k) => k === t.ink).length < m.goals.filter((v) => v.ink === t.ink).length,
    )
  )
    return;
  const selected = candidates.filter((t) => t.selected);
  if (selected.length !== 1) return;
  m.body = selected[0].ink;
  m.actors = candidates.filter((t) => t.ink === m.body).map((t) => t.p);
  m.active = m.actors.indexOf(selected[0].p);
  if (m.actors.length > 4) return;
  for (const [i, p] of m.boxes.entries()) {
    const grips = contacts(m, p, m.inks[i], tiles, i);
    if (!allowSockets && !grips.length && !m.attachments.has(p)) return;
    if (
      m.attachments.has(p) &&
      m.actors.length > 1 &&
      m.actors.every((x) => grips.some((g) => x === p + g.k) || x === p + m.attachments.get(p))
    )
      m.force.set(m.inks[i], m.actors.length);
    m.grips.push(...grips);
  }
  return m;
}
export function handleField(rows, minRings = 2, allowSockets = false, partial = false) {
  const groups = new Map();
  for (const v of parts(rows)) {
    if (v.w !== v.h || v.w % 2 === 0 || v.w < 5 || v.w > 9 || v.size < 4 * (v.w - 1)) continue;
    const n = v.w,
      a = pixels(rows, { n, w: rows[0].length }, v.x + rows[0].length * v.y);
    if (
      a[0] !== v.ink ||
      a.some((t, i) => (i % n === 0 || i % n === n - 1 || i < n || i >= n * (n - 1)) !== (t === v.ink))
    )
      continue;
    if (new Set(a).size !== 2) continue;
    const key = [n, v.x % n, v.y % n].join(':');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(v);
  }
  const found = [...groups.values()]
    .filter((a) => a.length >= minRings)
    .map((a) => bind(rows, a, allowSockets, partial))
    .filter(Boolean);
  return found.length === 1 ? found[0] : undefined;
}
export const pose = (m) => ({ a: m.actors, b: m.boxes, u: m.active, extra: [], r: m.boxes.map(() => 0) });
const hit = (m, s) => m.goals.every((g) => s.b.some((p, i) => p === g.p && m.inks[i] === g.ink));
export const match = (h, k) =>
  h.kind === 'push'
    ? h.k === -k
    : h.kind === 'draw'
      ? h.k === k
      : h.kind === 'slide'
        ? Math.abs(h.k) !== Math.abs(k)
        : false;
export const turned = (m, k, d) => {
  for (let i = 0; i < d; i++) k = Math.abs(k) === m.n ? k * m.w : -k / m.w;
  return k;
};
const armKey = (g) => [g.k, g.i, g.kind.charCodeAt(0)];
const merge = (base, extra) => [
  ...base.filter((g) => !extra.some((v) => v.i === g.i && v.k === g.k)),
  ...extra,
];
function revise(m, p, i, r, extra) {
  const axis = m.attachments.get(p);
  if (!axis) return extra;
  const k = turned(m, axis, 4 - r),
    kind = m.tools.get(p) ?? 'draw';
  if (merge(m.grips, extra).some((g) => g.i === i && g.k === k && g.kind === kind)) return extra;
  return merge(extra, [{ i, k, kind }]).sort((a, b) => a.i - b.i || a.k - b.k);
}
export const handles = (m, s) => {
  if (!m.turns.size && !s.extra.length) return m.grips;
  const cache = (m.cache ??= new WeakMap());
  if (cache.has(s.r)) return cache.get(s.r);
  const a = merge(m.grips, s.extra).map((g) => ({ ...g, k: turned(m, g.k, s.r[g.i]) }));
  cache.set(s.r, a);
  return a;
};
export function motion(m, s, d) {
  const { a, b, u, r, extra } = s;
  if (d === 5) {
    const next = { ...s, r: r.map((v, i) => (v + (m.turns.get(b[i]) ?? 0)) % 4) };
    next.extra = extra;
    for (const [i, p] of b.entries()) next.extra = revise(m, p, i, r[i], next.extra);
    if (
      (next.r.every((v, i) => r[i] === v) && next.extra === extra) ||
      handles(m, next).some((g) => b.includes(b[g.i] + g.k))
    )
      return;
    return next;
  }
  const grips = handles(m, s);
  const k = m.deltas[d - 1],
    p = a[u],
    q = p + k;
  if (!m.walk.has(q)) return;
  if (!grips.some((h) => b[h.i] + h.k === p))
    return b.includes(q) || a.includes(q) ? undefined : { ...s, a: a.map((x, i) => (i === u ? q : x)) };
  const active = grips.filter(
    (h) =>
      b[h.i] + h.k === p &&
      match(h, k) &&
      a.filter((x) => grips.some((g) => g.i === h.i && b[h.i] + g.k === x && match(g, k))).length >=
        (m.force.get(m.inks[h.i]) ?? 1),
  );
  if (active.length > 1) return;
  const at = active[0]?.i;
  if (grips.filter((h) => b[h.i] + h.k === p && match(h, k)).length > 1) return;
  if (at === undefined) {
    if (grips.some((h) => h.kind === 'draw' && b[h.i] + h.k === p && match(h, k))) return;
    if (b.includes(q) || a.includes(q)) return;
    const unit = a.slice();
    unit[u] = q;
    return { a: unit, b, u, r, extra };
  }
  const t = b[at] + k;
  if (!m.walk.has(t) || b.includes(t) || b.some((v, j) => j !== at && v === q)) return;
  const load = b.slice();
  load[at] = t;
  const unit = a.map((x) =>
    grips.some((g) => g.i === at && b[at] + g.k === x && (!m.aligned || match(g, k))) ? x + k : x,
  );
  if (!unit.every((x) => m.walk.has(x) && !load.includes(x)) || new Set(unit).size !== a.length) return;
  if (grips.some((g) => load.includes(load[g.i] + g.k))) return;
  return { a: unit, b: load, u, r, extra };
}
// Estimate the remaining work in reverse. Start with every feasible
// one-to-one assignment. Project two loads at a time, with synchronized
// switches, to reject assignments that would strand a partner. The summed
// detour penalty is a search priority, not a proof of minimal distance.
function cooperate(m, start) {
  const atlas = [],
    needs = m.inks.map((k) => m.force.get(k) ?? 1);
  // Individual transitions, discarding paths without a possible destination.
  for (const [i, p] of start.b.entries()) {
    const index = new Map(),
      all = [];
    function visit(p, r, extra) {
      const key = String.fromCharCode(p, r, ...extra.flatMap(armKey));
      if (index.has(key)) return index.get(key);
      const v = { i, p, r, extra, row: all.length, reverse: [], options: [] };
      index.set(key, v);
      all.push(v);
      return v;
    }
    const base = m.grips.filter((g) => g.i === i);
    visit(
      p,
      start.r[i],
      start.extra.filter((g) => g.i === i),
    );
    for (const v of all) {
      if (all.length > 12000) return () => Infinity;
      const { p, r, extra } = v;
      const marks = merge(base, extra).map((g) => ({ ...g, k: turned(m, g.k, r) }));
      v.marks = marks;
      v.occupy = marks.map((g) => p + g.k);
      for (const k of m.deltas) {
        if (!m.walk.has(p + k)) continue;
        const team = marks.filter((g) => m.walk.has(p + g.k) && m.walk.has(p + g.k + k) && match(g, k));
        if (team.length < needs[i]) continue;
        const dest = visit(p + k, r, extra);
        dest.reverse.push(v);
        v.options.push({ dest, team, k });
      }
      const attached = revise(m, p, i, r, extra);
      if (attached.length <= needs[i]) {
        v.turn = visit(p, (r + (m.turns.get(p) ?? 0)) % 4, attached);
        if (v.turn !== v) v.turn.reverse.push(v);
      }
    }
    const viable = m.goals.map((g, j) => {
      if (g.ink !== m.inks[i]) return false;
      const q = all.filter((v) => v.p === g.p);
      for (const v of q) (v.cost ??= [])[j] = 0;
      for (const v of q)
        for (const prev of v.reverse)
          if (prev.cost?.[j] == null) {
            (prev.cost ??= [])[j] = v.cost[j] + 1;
            q.push(prev);
          }
      return !!q.length;
    });
    atlas.push({ index, all, viable });
  }
  const jobs = [];
  function assign(j, left, task) {
    if (j === m.goals.length) {
      jobs.push(task);
      return;
    }
    if (jobs.length > 20) return;
    for (const i of left)
      if (atlas[i].viable[j]) {
        const mapping = task.slice();
        mapping[i] = j;
        assign(
          j + 1,
          left.filter((v) => v !== i),
          mapping,
        );
      }
  }
  assign(
    0,
    start.b.map((_, i) => i),
    [],
  );
  if (!jobs.length || jobs.length > 20) return () => Infinity;
  const pairs = [];
  const clear = (v, w) => v.p !== w.p && !v.occupy.includes(w.p) && !w.occupy.includes(v.p);
  for (const [i, A] of atlas.entries())
    for (let j = 0; j < i; j++) {
      const B = atlas[j];
      const count = A.all.length * B.all.length;
      if (count > 150000) continue;
      const width = B.all.length;
      const at = (v, w) => v.row * width + w.row;
      const edges = new Array(count),
        valid = (v, w) => v.cost || jobs.some((task) => task[v.i] == null);
      const free = (v, w, { dest, team, k }) =>
        clear(dest, w) &&
        team.filter((g) => !w.marks.some((a) => w.p + a.k === v.p + g.k && match(a, k))).length >= needs[v.i];
      for (const v of A.all)
        if (valid(v))
          for (const w of B.all)
            if (valid(w)) {
              if (!clear(v, w)) continue;
              const id = at(v, w);
              const edge = (v, w) => (edges[at(v, w)] ??= []).push(id);
              if (v.turn && w.turn && (v.turn !== v || w.turn !== w) && clear(v.turn, w.turn))
                edge(v.turn, w.turn);
              for (const x of v.options) if (free(v, w, x)) edge(x.dest, w);
              for (const x of w.options) if (free(w, v, x)) edge(v, x.dest);
            }
      const maps = new Map();
      const penalties = jobs.map((task) => {
        const a = task[i],
          b = task[j],
          k = [a, b].join(',');
        if (maps.has(k)) return maps.get(k);
        const cost = new Int16Array(count);
        cost.fill(-1);
        const q = [];
        for (const v of A.all)
          if (a == null || v.cost?.[a] === 0)
            for (const w of B.all)
              if (b == null || w.cost?.[b] === 0) {
                const h = at(v, w);
                q.push(h);
                cost[h] = 0;
              }
        for (const h of q)
          if (edges[h])
            for (const t of edges[h])
              if (cost[t] < 0) {
                cost[t] = cost[h] + 1;
                q.push(t);
              }
        maps.set(k, cost);
        return cost;
      });
      pairs.push({ i, j, at, penalties });
    }
  const cache = new Map();
  return (s) => {
    const id = footprint(s);
    if (cache.has(id)) return cache.get(id);
    const loc = s.b.map((p, i) =>
      atlas[i].index.get(String.fromCharCode(p, s.r[i], ...s.extra.filter((g) => g.i === i).flatMap(armKey))),
    );
    if (loc.some((x) => !x)) return Infinity;
    let best = Infinity;
    for (const [k, task] of jobs.entries()) {
      const scores = loc.map((v, i) => (task[i] == null ? 0 : (v.cost?.[task[i]] ?? Infinity)));
      let sum = scores.reduce((a, b, i) => a + b * needs[i], 0);
      if (!Number.isFinite(sum)) continue;
      let penalty = 0;
      for (const { i, j, at, penalties } of pairs) {
        const distance = penalties[k][at(loc[i], loc[j])];
        if (distance < 0) {
          penalty = Infinity;
          break;
        }
        penalty += Math.max(0, distance - scores[i] - scores[j]);
      }
      best = Math.min(best, sum + penalty * 3);
    }
    cache.set(id, best);
    return best;
  };
}
const footprint = (s) => String.fromCharCode(...s.b, ...s.r, ...s.extra.flatMap(armKey));
export function* translate(m, s) {
  const switched = motion(m, s, 5);
  if (switched) yield { v: switched, d: 5 };
  const arms = handles(m, s);
  const { b } = s;
  for (const [i, p] of b.entries()) {
    const necessity = m.force.get(m.inks[i]) ?? 1;
    for (let d = 1; d <= 4; d++) {
      const k = m.deltas[d - 1],
        q = p + k;
      if (!m.walk.has(q) || b.includes(q)) continue;
      const t = b.slice();
      t[i] = q;
      if (arms.some((g) => t.includes(t[g.i] + g.k))) continue;
      const team = arms.filter(
        (g) =>
          g.i === i &&
          match(g, k) &&
          m.walk.has(q + g.k) &&
          m.walk.has(p + g.k) &&
          !arms.some((a) => a.i !== i && b[a.i] + a.k === p + g.k && match(a, k)),
      );
      if (team.length < necessity) continue;
      yield { v: { ...s, b: t }, d, i, team: team.map((g) => p + g.k) };
    }
  }
}
export function walk(m, s, u, end) {
  const a = s.a.slice(),
    p = a[u],
    reached = new Map([[p, 0]]),
    contacts = new Set(handles(m, s).map((v) => s.b[v.i] + v.k));
  const start = { ...s, u },
    path = [];
  const at = (q) => ({ ...start, a: s.a.map((x, i) => (i === u ? q : x)) });
  for (const x of reached.keys()) {
    if (end(x)) {
      for (let v = x; v !== p; ) {
        const d = reached.get(v);
        path.push({ to: at(v), d });
        v -= m.deltas[d - 1];
      }
      if (u !== s.u && x !== p) path.push({ to: start, select: u });
      return path.reverse();
    }
    const t = contacts.has(x) ? at(x) : null;
    for (let d = 1; d <= 4; d++) {
      const q = x + m.deltas[d - 1];
      if (reached.has(q) || !m.walk.has(q) || a.includes(q) || s.b.includes(q)) continue;
      if (t && motion(m, t, d)?.b !== s.b) continue;
      if (m.valid && !m.valid(at(x), at(q))) continue;
      reached.set(q, d);
    }
  }
}
// Turn a projected load translation into a verified sequence of walks,
// selections and a joint motion. Keep only the best approach per load pose.
export function assemble(m, s, x) {
  if (x.d === 5) return [{ to: x.v, d: 5 }];
  let t = s;
  const path = [],
    force = m.force.get(m.inks[x.i]) ?? 1;
  for (let stage = 0; stage <= 2 * s.a.length; stage++) {
    const ready = t.a.map((p, i) => i).filter((i) => x.team.includes(t.a[i]));
    if (ready.length >= force) {
      const u = ready.includes(t.u) ? t.u : ready[0];
      const active = { ...t, u };
      const next = motion(m, active, x.d);
      if (next && next.b[x.i] === x.v.b[x.i] && (!m.valid || m.valid(active, next))) {
        if (u !== t.u) path.push({ to: active, select: u });
        path.push({ to: next, d: x.d });
        return path;
      }
      const k = m.deltas[x.d - 1],
        grips = handles(m, t)
          .filter((g) => g.i === x.i)
          .map((g) => t.b[g.i] + g.k);
      const v = t.a.findIndex((p) => !grips.includes(p) && (p === x.v.b[x.i] || grips.includes(p - k)));
      if (v < 0) return;
      const actions = walk(m, t, v, (p) => p !== x.v.b[x.i] && !grips.includes(p - k) && !grips.includes(p));
      if (!actions?.length) return;
      path.push(...actions);
      t = path.at(-1).to;
      continue;
    }
    let shortest;
    for (const u of t.a.keys())
      if (!ready.includes(u)) {
        const steps = walk(m, t, u, (p) => x.team.includes(p));
        if (steps?.length && (!shortest || steps.length < shortest.length)) shortest = steps;
      }
    if (!shortest) return;
    path.push(...shortest);
    t = path.at(-1).to;
  }
}
export function arrange(m, start, budget, limit = 5000) {
  const score = cooperate(m, start),
    seen = new Map(),
    buckets = [];
  let low = 0,
    total = 0;
  function add(t, path) {
    const id = footprint(t);
    if (seen.get(id) <= path.length) return;
    const work = score(t);
    if (!Number.isFinite(work) || path.length > budget) return;
    seen.set(id, path.length);
    const n = hit(m, t) ? 0 : path.length + work * 5;
    (buckets[n] ??= []).push({ t, path });
    total++;
    low = Math.min(low, n);
  }
  add(start, []);
  while (total && seen.size <= limit) {
    while (!buckets[low]?.length) low++;
    const { t, path } = buckets[low].pop();
    total--;
    if (seen.get(footprint(t)) < path.length) continue;
    if (hit(m, t)) return path;
    for (const x of translate(m, t)) {
      if (seen.get(footprint(x.v)) <= path.length + 1 || !Number.isFinite(score(x.v))) continue;
      const steps = assemble(m, t, x);
      if (steps && steps.length + path.length <= budget) add(steps.at(-1).to, [...path, ...steps]);
    }
  }
}
// An occluded target is provisional. Test its rim on the first uncovered frame.
export function infer(m, s) {
  if (m.boxes.length !== m.goals.length + 1) return;
  const ink = m.inks.find(
    (v) => m.inks.filter((x) => x === v).length > m.goals.filter((g) => g.ink === v).length,
  );
  const options = [];
  for (const [i, p] of m.boxes.entries()) {
    if (m.inks[i] === ink || m.turns.has(p) || m.attachments.has(p) || m.goals.some((g) => g.p === p))
      continue;
    const g = { p, ink, occluded: true };
    const score = cooperate({ ...m, goals: [...m.goals, g] }, s);
    if (Number.isFinite(score(s))) options.push(g);
  }
  if (options.length === 1) m.goals.push(options[0]);
}
export function uncover(m, s, t, rows) {
  const n = m.n;
  let more = false;
  for (const p of [...s.b, ...s.a]) {
    if (t.b.includes(p) || t.a.includes(p)) continue;
    const old = m.goals.find((g) => g.p === p);
    if (old && !old.occluded) continue;
    const a = pixels(rows, m, p),
      ink = mode(a);
    if (
      m.inks.includes(ink) &&
      a[a.length >> 1] === m.floor &&
      [0, n - 1, n * n - n, n * n - 1].every((i) => a[i] === ink) &&
      a.filter((v) => v === ink).length >= n * 2
    ) {
      if (old && old.ink === ink) {
        old.occluded = false;
        continue;
      }
      m.goals.push({ p, ink });
      more = true;
    }
    if (old) {
      m.goals.splice(m.goals.indexOf(old), 1);
      more = true;
    }
  }
  return more;
}
function agrees(m, s, rows) {
  for (const [i, p] of s.a.entries()) {
    const a = pixels(rows, m, p);
    if (
      a.filter((t) => t === m.body).length < m.n * 2 ||
      (!m.attachments.has(p) && !m.turns.has(p) && (a[a.length >> 1] !== m.body) !== (i === s.u))
    )
      return false;
  }
  return s.b.every((p, i) => pixels(rows, m, p).filter((t) => t === m.inks[i]).length >= 4 * (m.n - 1));
}
export class GraspLab {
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
    if (this.done || !four.every((d) => b.o.available_action_refs.includes('ACTION' + d))) return;
    if (!this.m) {
      const m = handleField(b.rows);
      if (!m || !b.o.available_action_refs.includes('ACTION6')) {
        this.done = true;
        return;
      }
      this.m = m;
      this.s = pose(m);
      this.transferred = !this.fresh && m.inks.some((k) => this.force?.has(k) && !m.force.has(k));
      if (this.transferred) m.force = new Map([...this.force, ...m.force]);
      if (!this.fixed) infer(m, this.s);
    }
    if (this.ref && this.ref !== b.o.observation_ref) {
      this.done = true;
      return;
    }
    const m = this.m,
      s = this.s;
    if (!this.path.length) this.path = arrange(m, s, b.left) ?? [];
    if (!this.path.length) {
      this.done = true;
      return;
    }
    const step = this.path[0],
      t = step.to;
    const [x, y] = xy(t.a[t.u], m.w);
    if (step.d && !b.o.available_action_refs.includes('ACTION' + step.d)) return;
    const command = step.d
      ? { action_ref: 'ACTION' + step.d, data: {} }
      : { action_ref: 'ACTION6', data: { x: x + (m.n >> 1), y: y + (m.n >> 1) } };
    const record = {
      objective: 'match loads to targets',
      laws: m.grips.map((g) => g.kind),
      before: s,
      next: t,
      prior: this.transferred,
      force: [...m.force.entries()],
      occluded: m.goals.find((g) => g.occluded)?.p,
      forecast: this.path.map((v) => v.d ?? point(v.to.a[v.to.u], m.w, m.n)),
    };
    return {
      command,
      rule: 'grasp-revision',
      cost: this.path.length,
      support: 27,
      operations: ['C01', 'S03', 'R03'],
      induction: { revision: record },
      test: (after) => {
        this.ref = after.o.observation_ref;
        this.path.shift();
        const discovered = !this.fixed && uncover(m, s, t, after.rows);
        const inert =
          step.d === 5 &&
          [...handles(m, s), ...handles(m, t)].every((g) => {
            const p = t.b[g.i] + g.k;
            return !m.walk.has(p) || pixels(b.rows, m, p).join() === pixels(after.rows, m, p).join();
          });
        if (inert || !agrees(m, t, after.rows) || (!this.path.length && !discovered)) {
          if (!this.fixed && t.b !== s.b && m.actors.length > 1) {
            const i = t.b.findIndex((p, j) => s.b[j] !== p);
            if (i >= 0 && !m.force.has(m.inks[i])) {
              m.force.set(m.inks[i], 2);
              const alternate = motion(m, s, step.d) ?? s;
              if (agrees(m, alternate, after.rows)) {
                this.s = alternate;
                this.force = new Map(m.force);
                this.path = [];
                return false;
              }
              m.force.delete(m.inks[i]);
            }
          }
          this.done = true;
          return false;
        }
        this.s = t;
        if (discovered) this.path = [];
        if (s.b !== t.b) this.force = new Map(m.force);
        return true;
      },
    };
  }
}
