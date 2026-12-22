import { fit, signature } from './effect-laws.mjs';
// Sparse simultaneous assignments. No literal frame, command or absolute coordinate
// may appear in a program. An offset has to be applied to an observed support.
export function commonEffects(outputs) {
  const rows = outputs.filter(Boolean);
  if (rows.length < 2) return new Map();
  return new Map([...rows[0]].filter(([i, v]) => rows.every((r) => r.get(i) === v)));
}
function subtract(x, y) {
  return new Map([...x].filter(([i]) => !y.has(i)));
}
function offset(a, b, w) {
  if (!a?.size || !b?.size) return null;
  const first = (m) => Math.min(...m.keys());
  const i = first(a),
    j = first(b);
  return [(j % w) - (i % w), Math.floor(j / w) - Math.floor(i / w)];
}
function move(s, m, [x, y]) {
  const z = new Map();
  for (const [i, v] of m) {
    const u = (i % s.w) + x,
      t = Math.floor(i / s.w) + y;
    if (u < 0 || u >= s.w || t < 0 || t >= s.h) return null;
    const j = t * s.w + u;
    if (s.pixels[j] !== v) z.set(j, v);
  }
  return z;
}
function reverse(p) {
  return p && new Map([...p.writes].map(([i]) => [i, p.a.pixels[i]]));
}
export function environment(s, q, rows, history, common) {
  const recent = rows.at(-1)?.p,
    previous = history.at(-1);
  const same = recent?.writes,
    last = previous?.writes,
    origin = rows[0]?.p.writes;
  const atoms = {
    ...q.variants,
    same,
    last,
    origin,
    older: rows.at(-2)?.p.writes,
    shared: common,
    private: origin && subtract(origin, common),
    undo: reverse(previous),
  };
  const vectors = {
    across: offset(same, last, s.w),
    step: offset(atoms.older, same, s.w),
    time: offset(history.at(-2)?.writes, last, s.w),
  };
  return { s, atoms, vectors, cache: new Map() };
}
export function execute(node, ctx) {
  const { atoms, s, cache, vectors } = ctx;
  if (cache.has(node)) return cache.get(node);
  let out;
  if (typeof node === 'string') {
    const x = atoms[node];
    out = x && move(s, x, [0, 0]);
  } else {
    const [op, l, r] = node;
    if (op === 'move') {
      const d = typeof r === 'string' ? vectors[r] : r;
      out = d && atoms[l] && move(s, atoms[l], d);
    } else {
      const a = execute(l, ctx),
        b = execute(r, ctx);
      if (a && b) {
        if (op === 'except') out = subtract(a, b);
        else if (op === 'union' && ![...a].some(([i, v]) => b.has(i) && b.get(i) !== v))
          out = new Map([...a, ...b]);
      }
    }
  }
  cache.set(node, out ?? null);
  return out ?? null;
}
export function form(node) {
  return JSON.stringify(node, (_, v) => (Array.isArray(v) && typeof v[0] === 'number' ? 'offset' : v));
}
export function synthesize(ctx, target, mode = 'standard', reused = []) {
  const solutions = [],
    pool = [],
    seen = new Set();
  let searched = 0;
  function inspect(node, complexity) {
    searched++;
    const out = execute(node, ctx);
    if (!out?.size) return;
    const quality = fit(out, target);
    if (quality === 1) {
      solutions.push({ node, complexity });
      return;
    }
    if (!quality) return;
    const key = signature(out);
    if (!seen.has(key)) {
      seen.add(key);
      pool.push({ node, out, quality, complexity });
    }
  }
  for (const [name, x] of Object.entries(ctx.atoms)) {
    if (!x?.size) continue;
    inspect(name, 1);
    if (mode === 'atom') continue;
    for (const [vector, d] of Object.entries(ctx.vectors))
      if (d?.some(Boolean)) inspect(['move', name, vector], 2);
    // Invert the observed mismatch, then verify every output site, including
    // the ones that should have remained unchanged.
    const delta = offset(x, target, ctx.s.w);
    if (delta?.some(Boolean)) inspect(['move', name, delta], 3);
  }
  if (mode === 'atom' || mode === 'unary')
    return { solutions: solutions.sort((a, b) => a.complexity - b.complexity).slice(0, 8), searched };
  const shortlist = pool.sort((a, b) => b.quality - a.quality || a.complexity - b.complexity).slice(0, 10);
  for (const [j, a] of shortlist.entries()) {
    for (const [k, b] of shortlist.entries()) {
      if (k === j) continue;
      const op = a.out.size > target.size ? 'except' : 'union';
      if (op === 'union' && (j > k || a.out.size + b.out.size < target.size)) continue;
      if (op === 'except' && a.out.size - b.out.size > target.size) continue;
      inspect([op, a.node, b.node], 1 + a.complexity + b.complexity);
    }
  }
  // Residual search. Recover missing parts by solving for a second support,
  // or delete a predicted surplus. A successful subprogram may be a child of
  // a later invention. Do not use held-out effects as constants.
  if (mode === 'closure' && !solutions.length) {
    for (const { p, out } of reused) if (p.complexity < 10 && out.size) inspect(p.node, p.complexity);
    const frontier = pool.sort((a, b) => b.quality - a.quality || a.complexity - b.complexity).slice(0, 6);
    for (const root of frontier) {
      let expr = root.node,
        base = root.out,
        cost = root.complexity;
      for (let level = 0; level < 3 && cost < 11; level++) {
        const surplus = new Map([...base].filter(([i, v]) => target.get(i) !== v));
        const op = surplus.size ? 'except' : 'union';
        const residual = surplus.size ? surplus : subtract(target, base);
        if (!residual.size) break;
        let next = null;
        for (const [name, x] of Object.entries(ctx.atoms)) {
          if (!x?.size) continue;
          const d = offset(x, residual, ctx.s.w);
          const child = d.some(Boolean) ? ['move', name, d] : name;
          const patch = execute(child, ctx);
          if (
            !patch?.size ||
            [...patch].some(([i, v]) => !residual.has(i) || (op === 'union' && residual.get(i) !== v))
          )
            continue;
          const candidate = [op, expr, child],
            complexity = cost + (typeof child === 'string' ? 2 : 4);
          inspect(candidate, complexity);
          if (!next || patch.size > next.n || (patch.size === next.n && complexity < next.cost))
            next = { expr: candidate, cost: complexity, n: patch.size };
        }
        if (!next) break;
        expr = next.expr;
        cost = next.cost;
        base = execute(expr, ctx);
      }
    }
  }
  return { solutions: solutions.sort((a, b) => a.complexity - b.complexity).slice(0, 8), searched };
}
