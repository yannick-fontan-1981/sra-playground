const at = (m, t, s) => m.walk.has(t) || s.bridges.includes(t);
const man = (m, a, b) =>
  (Math.abs((a % m.w) - (b % m.w)) + Math.abs(Math.floor(a / m.w) - Math.floor(b / m.w))) /
  Math.abs(m.delta[3]);
// Separate material needed to cross a cut from the material still
// needed on its far side. Recompute reachability for each new support.
export function construction(m) {
  const maps = new Map(),
    cuts = new Map();
  function costs(t, bridges) {
    const key = t + '/' + bridges;
    if (maps.has(key)) return maps.get(key);
    const q = [t],
      dist = new Map([[t, 0]]);
    const bearing = (p) => m.walk.has(p) || bridges.includes(p);
    for (const x of q)
      for (const k of m.delta) {
        const y = x + k;
        if (!dist.has(y) && bearing(y) && bearing(y + k)) {
          dist.set(y, dist.get(x) + 1);
          q.push(y);
        }
      }
    maps.set(key, dist);
    return dist;
  }
  function cut(s) {
    const id = s.bridges.join();
    if (!cuts.has(id)) {
      const regions = new Map(),
        bounds = new Map();
      for (const p of [...m.walk, ...s.bridges]) {
        if (regions.has(p)) continue;
        const q = [p],
          edge = new Set();
        regions.set(p, p);
        for (const t of q)
          for (const k of m.delta) {
            const u = t + k;
            if (regions.has(u)) continue;
            if (at(m, u, s)) {
              regions.set(u, p);
              q.push(u);
            } else if (m.fluid.has(u) && at(m, u + k, s)) edge.add(u);
          }
        bounds.set(p, [...edge]);
      }
      cuts.set(id, { regions, bounds });
    }
    return cuts.get(id);
  }
  const cache = new Map();
  return (s) => {
    if (s.b.length < m.pads.length) return Infinity;
    const { regions, bounds } = cut(s),
      here = regions.get(s.p);
    const out = m.pads.filter((p) => !s.b.includes(p) && regions.get(p) !== here);
    const remote = regions.get(m.goal) !== here || out.length;
    const banks = bounds.get(here);
    if (remote && (!banks.length || s.b.length <= m.pads.length)) return Infinity;
    const req = m.pads.filter((t) => regions.get(t) === here);
    const key = here + '/' + s.b + '/' + s.bridges;
    let work = cache.get(key);
    if (work == null) {
      function assign(i, available) {
        if (i === req.length && !remote) return 0;
        const targets = i === req.length ? banks : [req[i]];
        let best = Infinity;
        for (const t of targets) {
          const map = costs(t, s.bridges);
          for (let j = 0; j < s.b.length; j++)
            if (available & (1 << j)) {
              const v = map.get(s.b[j]);
              if (v == null || v >= best) continue;
              best = Math.min(best, v + (i === req.length ? 0 : assign(i + 1, available ^ (1 << j))));
            }
        }
        return best;
      }
      work = assign(0, (1 << s.b.length) - 1);
      cache.set(key, work);
    }
    if (!work) return 2 * man(m, s.p, m.goal);
    const next = Math.min(
      30,
      ...s.b.filter((t) => regions.get(t) === here && !req.includes(t)).map((t) => man(m, t, s.p)),
    );
    const bound = remote ? 90 + out.length * 25 : 0;
    return work * 7 + next * 2 + bound;
  };
}

// A support and a weight both cost one object. Enumerate minimal sets
// of new supports that admit a complete assignment, including the space
// needed behind each future push. No assignment is a commitment to act.
export function obligations(m, start) {
  if (start.b.length > 10 || m.pads.length > 5 || !m.fluid.size) return;
  const maps = new Map(),
    cache = new Map();
  function distances(t, supports) {
    const key = t + '/' + supports;
    if (maps.size > 8000) maps.clear();
    if (maps.has(key)) return maps.get(key);
    const walk = (p) => m.walk.has(p) || supports.includes(p);
    const q = [t],
      dist = new Map([[t, 0]]);
    for (const p of q)
      for (const k of m.delta) {
        const old = p + k;
        if (dist.has(old) || !walk(old) || !walk(old + k)) continue;
        dist.set(old, dist.get(p) + 1);
        q.push(old);
      }
    maps.set(key, dist);
    return dist;
  }
  function cost(tables, boxes) {
    function assign(i, available) {
      if (i === tables.length) return 0;
      let best = Infinity;
      for (let j = 0; j < boxes.length; j++)
        if (available & (1 << j)) {
          const v = tables[i].get(boxes[j]);
          if (v == null || v >= best) continue;
          best = Math.min(best, v + assign(i + 1, available ^ (1 << j)));
        }
      return best;
    }
    return assign(0, (1 << boxes.length) - 1);
  }
  const spare = start.b.length - m.pads.length;
  if (spare < 1) return;
  const choices = [...m.fluid].filter(
    (p) =>
      !start.bridges.includes(p) &&
      m.delta.some((k) => at(m, p + k, start) && at(m, p + 2 * k, start)) &&
      m.delta.filter((k) => at(m, p + k, start)).length > 1,
  );
  for (const p of m.walk)
    for (const k of m.delta) {
      if (!m.walk.has(p - k)) continue;
      const line = [];
      for (let t = p + k; line.length < spare && m.fluid.has(t); t += k) {
        line.push(t);
        if (m.walk.has(t + k) && line.length <= 3)
          for (const q of line) if (!choices.includes(q)) choices.push(q);
      }
    }
  if (choices.length > 38 || (choices.length > 20 && spare > 3)) return;
  const sets = [];
  function build(supports, j, left) {
    if (left) {
      for (let i = j; i <= choices.length - left; i++) build([...supports, choices[i]], i + 1, left - 1);
      return;
    }
    const reach = new Set([start.p]);
    for (const t of reach)
      for (const k of m.delta) if (m.walk.has(t + k) || supports.includes(t + k)) reach.add(t + k);
    if (!reach.has(m.goal) || !m.pads.every((t) => reach.has(t))) return;
    const tgts = [...m.pads, ...supports.filter((t) => !start.bridges.includes(t))];
    const tables = tgts.map((t) => distances(t, supports));
    if (cost(tables, start.b) < Infinity) sets.push({ tgts, tables, supports });
  }
  for (
    let k = 0;
    k <= Math.min(spare, 6) && (!sets.length || (k === 3 && sets[0].supports.length === 2));
    k++
  )
    build(start.bridges, 0, k);
  if (!sets.length || sets[0].supports.length < 2) return;
  return (s) => {
    const key = s.b + '/' + s.bridges;
    let opt = cache.get(key);
    if (!opt) {
      let work = Infinity,
        targets = [];
      for (const { tgts, tables, supports } of sets) {
        if (!s.bridges.every((p) => supports.includes(p))) continue;
        const v = cost(
          tables.filter((_, i) => !s.bridges.includes(tgts[i])),
          s.b,
        );
        if (v < work) {
          work = v;
          targets = tgts;
        }
      }
      const active = s.b.filter((p) => !targets.includes(p));
      opt = { work, active };
      cache.set(key, opt);
    }
    if (!opt.work) return man(m, s.p, m.goal) * 2;
    return opt.work * 8 + 2 * Math.min(20, ...opt.active.map((t) => man(m, s.p, t)));
  };
}

// A switch can simultaneously unlock the exit and isolate itself.
// If another closure points along that cut, a contiguous row transmits
// its impulse. First evacuate enough material, then load and fire.
function transmission(m, start) {
  if (m.fluid.size || m.hazards.length || start.bridges.length) return;
  for (const stop of m.circuits) {
    if (!stop.open || stop.marks.length !== 1 || !m.pads.includes(stop.marks[0])) continue;
    const plate = stop.marks[0],
      cut = stop.mouths[0],
      near = new Set([plate]);
    for (const t of near) for (const k of m.delta) if (m.walk.has(t + k) && t + k !== cut) near.add(t + k);
    if (near.has(m.goal)) continue;
    for (const emitter of m.circuits) {
      if (!emitter.open || !emitter.k || emitter === stop || emitter.marks.length !== 1) continue;
      const launcher = emitter.mouths[0],
        line = [];
      let t = launcher;
      while (m.walk.has(t) && t !== plate && line.length <= start.b.length) {
        line.unshift(t);
        t += emitter.k;
      }
      if (t !== plate || line.length > start.b.length || !line.includes(cut) || !near.has(line[0])) continue;
      return { line, cut, plate, near, launcher, switchAt: emitter.marks[0] };
    }
  }
}

function localPlan(m, s, move, score, done, budget, limit) {
  const unique = (t) => String.fromCharCode(t.p, ...t.b);
  const seen = new Map(),
    buckets = [];
  let low = 0,
    total = 0;
  function add(t, path) {
    const key = unique(t);
    if (seen.get(key) <= path.length) return;
    const h = score(t);
    if (!Number.isFinite(h)) return;
    seen.set(key, path.length);
    const n = path.length + Math.ceil(h);
    (buckets[n] ??= []).push({ t, path });
    total++;
    low = Math.min(n, low);
  }
  add(s, '');
  while (total && seen.size < limit) {
    while (!buckets[low]?.length) low++;
    const { t, path } = buckets[low].pop();
    total--;
    if (done(t)) return { t, path };
    if (seen.get(unique(t)) < path.length || path.length >= budget) continue;
    for (let d = 1; d <= 4; d++) {
      const next = move(m, t, 'pull', d);
      if (next !== t) add(next, path + d);
    }
  }
}

export function relayPlan(m, start, move, budget, limit) {
  const route = transmission(m, start);
  if (!route) return;
  const { line, plate, cut, near, launcher, switchAt } = route,
    mouth = line[0];
  const distance = (a, b) => man(m, a, b);
  const transfer = (s) => {
    const from = s.b.filter((t) => near.has(t)),
      left = from.length;
    if (s.b.includes(cut) && s.b.includes(mouth) && (near.has(s.p) || left > 1)) return Infinity;
    if (!left || (left === 1 && s.b.includes(mouth) && !near.has(s.p))) return 0;
    let h = left * 40 + Number(!s.b.includes(mouth)) * 6 + Number(s.b.includes(cut)) * 6;
    h += from.reduce((a, p) => a + distance(p, mouth) * 3, 0);
    return h + Math.min(...from.concat(mouth).map((t) => distance(t, s.p))) * 2;
  };
  const load = (s) => {
    if (s.b.includes(plate) && !near.has(s.p)) return distance(s.p, m.goal);
    const free = s.b.filter((t) => !line.includes(t));
    if (near.has(s.p) || free.some((t) => near.has(t))) return Infinity;
    let h = free.reduce((sum, p) => sum + Math.min(...line.map((x) => distance(x, p))) + 3, 0);
    for (const t of line) if (!s.b.includes(t)) h += 2;
    if (!s.b.includes(cut)) h += 7;
    if (!s.b.includes(launcher) && s.b.includes(switchAt)) h += 2;
    if (h === 0) return 3 + distance(s.p, switchAt);
    return 5 * h + Math.min(10, ...free.map((t) => distance(t, s.p))) * 2;
  };
  const prep = localPlan(m, start, move, transfer, (s) => transfer(s) === 0, budget, limit);
  if (!prep) return;
  const finish = localPlan(m, prep.t, move, load, (s) => s.p === m.goal, budget - prep.path.length, limit);
  if (finish) return [...(prep.path + finish.path)].map(Number);
}
