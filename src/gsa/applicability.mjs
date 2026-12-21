import { equal } from './learn-motion.mjs';
import { project } from './vector-laws.mjs';
const norm = (v) => Math.abs(v[0]) + Math.abs(v[1]);
const valid = (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite);
// An absent operand never supplies a negative literal. No tokens for world,
// absolute position, track, level, training ref, or outcome in the language.
export function facts(x, c, m) {
  if ('actual' in x) throw Error('future');
  const { relation: a, vectors, B } = x,
    t = {};
  if (
    m.version !== 1 ||
    m.units !== 'cell/step' ||
    m.roles.join('/') !== 'subject/companion/reference' ||
    !m.when.every(([k, v]) => a[k] === v) ||
    !valid(c.v) ||
    !valid(B)
  )
    return null;
  const implied = project(m.law, x);
  if (!implied || !equal(implied, c.v)) return null;
  for (const k of ['matched', 'cohort', 'edge', 'anchor', 'recent', 'repeated']) t[k] = a[k] ?? null;
  for (const r of ['unbound', 'different', 'together']) t['role=' + r] = a.role == null ? null : a.role === r;
  t.point = a.action == null ? null : a.action === 'point';
  t.contested = c.conflict;
  t.constructed = c.induced;
  t.many = c.support >= 4;
  t.agreement = equal(c.v, x.border);
  const fields = { local: B, proposal: c.v, ...vectors };
  for (const [k, v] of Object.entries(fields)) {
    t['present:' + k] = valid(v);
    t['moves:' + k] = valid(v) ? norm(v) > 0 : null;
    for (const l of ['proposal', 'local', 'response']) {
      if (k === l) continue;
      const u = fields[l],
        tag = '(' + l + ',' + k + ')',
        ok = valid(u) && valid(v);
      t['equal' + tag] = ok ? equal(u, v) : null;
      t['shorter' + tag] = ok ? norm(u) < norm(v) : null;
      t['toward' + tag] = ok ? u[0] * v[0] + u[1] * v[1] > 0 : null;
      t['opposed' + tag] = ok ? u[0] * v[0] + u[1] * v[1] < 0 : null;
    }
  }
  return t;
}
const sum = () => [0, 0, 0, 0];
function add(t, e) {
  t[e.y] += e.w;
  return t;
}
const mass = (t) => t.reduce((a, b) => a + b, 0);
function purity(t) {
  const n = mass(t);
  return n ? ((t[1] - t[2]) ** 2 + (t[1] + t[3]) ** 2) / n : 0;
}
export function training(archive, pool) {
  const out = [],
    seen = new Set();
  for (const g of archive) {
    if (g.split !== 'development') throw Error('reserved');
    for (const { actual, ...x } of g.rows) {
      if (!x.candidates.length || seen.has(x.ref)) continue;
      seen.add(x.ref);
      const variants = new Map();
      for (const c of x.candidates) {
        const k = c.v.join();
        if (variants.has(k)) continue;
        const t = facts(x, c, pool[c.key]);
        if (!t) throw Error('binding');
        const y = +equal(c.v, actual) + 2 * equal(x.B, actual);
        variants.set(k, { ref: x.ref, key: c.key, f: g.fold, t, y });
      }
      for (const e of variants.values()) out.push({ ...e, w: 1 / variants.size });
    }
  }
  return out;
}
const distinct = (a) => new Set(a.map((e) => e.f)).size;
export function induce(rows, { depth = 4, budget = 4096 } = {}) {
  let probes = 0,
    interrupted = false;
  const features = Object.keys(rows[0]?.t ?? {}).sort();
  function grow(a, path) {
    const totals = a.reduce(add, sum()),
      n = mass(totals);
    const pos = a.filter((e) => e.y === 1),
      neg = a.filter((e) => e.y === 2);
    const gain = (totals[1] - totals[2]) / (n + 4),
      p = (totals[1] + totals[3] + 1) / (n + 4);
    const support = distinct(pos),
      opposition = distinct(neg);
    const leaf = {
      path,
      n,
      gain,
      p,
      support,
      opposition,
      groups: distinct(a),
      use: support >= 2 && gain > 0 && support >= opposition,
      witness: pos[0]?.ref,
      exception: neg[0]?.ref,
    };
    if (path.length >= depth || n < 6) return leaf;
    let best,
      quality = purity(totals) + 0.6;
    for (const k of features) {
      if (++probes > budget) {
        interrupted = true;
        return leaf;
      }
      const left = sum(),
        right = sum(),
        unknown = sum();
      for (const e of a) add(e.t[k] == null ? unknown : e.t[k] ? right : left, e);
      if (Math.min(mass(left), mass(right)) < 2) continue;
      // Missing measurements have no branch and default to the local model.
      const score = purity(left) + purity(right) - mass(unknown) * 0.1;
      if (score > quality) {
        quality = score;
        best = k;
      }
    }
    if (!best) return leaf;
    const fork = (b) =>
      grow(
        a.filter((e) => e.t[best] === b),
        [...path, [best, b]],
      );
    return { test: best, base: leaf, no: fork(false), yes: fork(true) };
  }
  const tree = grow(rows, []);
  return { version: 1, tree, features: features.length, probes: Math.min(probes, budget), interrupted };
}
export function inspect(tree, t) {
  if (!t) return { missing: 'binding' };
  while (tree.test) {
    const v = t[tree.test];
    if (v == null) return { missing: tree.test };
    tree = v ? tree.yes : tree.no;
  }
  return tree;
}
export function decide(model, x, pool) {
  if (model.version !== 1 || 'actual' in x) throw Error('invalid forecast request');
  const options = x.candidates.map((c) => ({ c, leaf: inspect(model.tree, facts(x, c, pool[c.key])) }));
  const first = options[0];
  if (!first) return { G: x.B, R: x.B, H: x.B, T: x.B };
  const chosen = options.reduce((a, b) => ((b.leaf.p ?? -1) > (a.leaf.p ?? -1) ? b : a));
  const guard = (o) => (o.leaf.use ? o.c.v : x.B);
  const history = chosen.c.earlier;
  return {
    G: guard(first),
    R: chosen.c.v,
    H: guard(chosen),
    T: history.at(-1) === 1 ? guard(chosen) : x.B,
    first,
    chosen,
  };
}
