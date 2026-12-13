import { relaySingleSteps } from '../../../../../src/sic/observed-relay-plan.ts';
const dist = (a, b) => Math.abs((a >> 6) - (b >> 6)) + Math.abs((a % 64) - (b % 64));

// Distances inverses à une seule charge. Les deux acteurs et le coût de
// sélection sont explicites. Ce classement ne garantit aucune optimalité.
export function chercher(m, s, order, budget, trace, width = 128) {
  const cells = [...m.floor, ...(order ?? [])];
  const idx = new Map(cells.map((x, i) => [x, i + 1]));
  const L = cells.length + 1;
  const slot = (a, b, l) => ((idx.get(a) * L + idx.get(b)) * L + (idx.get(l) ?? 0)) * 2;
  const fields = [];
  function make(i) {
    const sup = order.slice(0, i).sort((a, b) => a - b),
      solid = [...m.floor, ...sup],
      goal = order[i];
    const back = new Map(),
      fin = new Set();
    const table = new Uint16Array(L ** 3 * 2).fill(999),
      queue = [[]];
    for (let a of solid)
      for (let b of solid)
        if (b !== a) {
          if (goal === undefined && m.goals.includes(a) && m.goals.includes(b))
            for (let k = 0; k < 2; k++) fin.add(slot(a, b) + k);
          for (let l of goal === undefined ? [null] : solid)
            if (l !== a && l !== b) {
              const code = slot(a, b, l);
              const pose = { actors: [a, b], reflectors: [], loads: l === null ? [] : [l], supports: sup };
              trace.projections++;
              for (let t of relaySingleSteps(m, pose)) {
                const z = t.after;
                if (z.supports.length > i && !z.supports.includes(goal)) continue;
                const v = slot(...z.actors, z.loads[0]) + t.actor;
                if (goal !== undefined && z.supports.length > i) fin.add(v);
                if (!back.has(v)) back.set(v, []);
                back.get(v).push(code + t.actor);
              }
            }
        }
    for (let x of fin) {
      table[x] = 0;
      queue[0].push(x);
    }
    for (let [d, row] of queue.entries())
      for (let v of row ?? [])
        if (d === table[v])
          for (let src of back.get(v) ?? []) {
            for (let [j, n] of [
              [src, d + 1],
              [src ^ 1, d + 2],
            ])
              if (table[j] > n) {
                table[j] = n;
                (queue[n] ??= []).push(j);
              }
          }
    const min = new Map();
    for (let l of solid) min.set(l, Math.min(...solid.flatMap((a) => solid.map((b) => table[slot(a, b, l)]))));
    return { table, min };
  }
  trace.projections = 0;
  if (order) for (let i = 0; i <= order.length; i++) fields.push(make(i));
  const N = order?.length;
  const bins = [],
    seen = new Map(),
    key = (z, i) => z.actors.join() + '.' + z.loads.join() + '.' + z.supports.join() + '.' + i;
  const rank = (z, i) => {
    if (!order) {
      const [a, b] = z.actors,
        [u, v] = m.goals;
      return Math.min(dist(a, u) + dist(b, v), dist(a, v) + dist(b, u)) + z.loads.length * cells.length;
    }
    let k = z.supports.length,
      F = fields[k];
    if (k === N) return F.table[slot(...z.actors) + i];
    const others = z.loads.map((l) =>
      k === N - 1 ? 0 : Math.min(...fields.slice(k + 1, N).map((f) => f.min.get(l))),
    );
    const total = others.reduce((a, b) => a + b, 0);
    let d = Infinity;
    for (let [j, l] of z.loads.entries()) {
      let g = F.table[slot(...z.actors, l) + i];
      d = Math.min(d, g + (total - others[j]) / 2);
    }
    return d + (N - k) * cells.length;
  };
  trace.extractions = 0;
  function add(z, i, c, prev, t) {
    if (c > budget) return;
    const id = key(z, i);
    if (seen.get(id) <= c) return;
    const f = rank(z, i);
    seen.set(id, c);
    (bins[c] ??= []).push({ z, i, c, prev, t, f });
  }
  add(s, m.activeActor, 0);
  for (let c = 0; c <= budget; c++) {
    const next = bins[c] ?? [];
    next.sort((a, b) => a.f - b.f);
    let accepted = 0;
    for (const p of next) {
      const { z, i } = p;
      if (seen.get(key(z, i)) !== c) continue;
      if (accepted++ >= width) break;
      trace.extractions++;
      if (m.goals.every((g) => z.actors.includes(g))) {
        let line = [];
        for (let r = p; r.t; r = r.prev) line.unshift(r.t);
        trace.gestes = c;
        return line;
      }
      for (let t of relaySingleSteps(m, z)) {
        let n = t.after;
        if (order && n.supports.length > z.supports.length && !n.supports.includes(order[z.supports.length]))
          continue;
        add(n, t.actor, c + 1 + Number(t.actor !== i), p, t);
      }
    }
  }
}
