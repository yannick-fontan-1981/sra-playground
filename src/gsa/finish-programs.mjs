import { temporalFacts, temporalRule } from './ordered-trigger.mjs';
import { applies } from './local-trigger.mjs';

// Durations, repetition and cancellation are measured relative to the
// current episode. A later occurrence starts a new interval.
export function clocks(path, i) {
  const out = new Set(temporalFacts(path, i));
  for (const a of new Set(path)) {
    const at = path.lastIndexOf(a),
      age = path.length - at,
      tail = path.slice(at + 1);
    const count = path.filter((x) => x === a).length;
    let run = 1;
    while (at >= run && path[at - run] === a) run++;
    for (let j = 2; j <= count; j++) out.add('count/' + a + '/' + j);
    for (let j = 2; j <= run; j++) out.add('burst/' + a + '/' + j);
    out.add('age/' + a + '/' + age);
    for (const b of new Set(tail)) out.add('since/' + a + '/' + b);
  }
  return out;
}
export function holds(need, set) {
  return need.every((k) => (k[0] === '!' ? !set.has(k.slice(1)) : set.has(k)));
}
const id = (p) => p.join('/');
const subsequences = new Map();
function parts(path) {
  const key = id(path);
  if (!subsequences.has(key)) {
    let paths = [[]];
    for (const i of path) paths = paths.concat(paths.map((p) => [...p, i]));
    subsequences.set(key, [...new Map(paths.map((p) => [id(p), p])).values()]);
  }
  return subsequences.get(key);
}
// Search for a separating conjunction, restricted to stable literals.
// If successes are heterogeneous learn alternative sufficient hypotheses.
export function induceFinish(rows, i) {
  const data = rows.filter((r) => r.i === i),
    pos = data.filter((r) => r.pass),
    neg = data.filter((r) => !r.pass);
  if (!pos.length) return null;
  const examples = data.map((r) => ({ ...r, set: clocks(r.path, i) }));
  const yes = examples.filter((r) => r.pass),
    no = examples.filter((r) => !r.pass);
  const keys = [...new Set(examples.flatMap((e) => [...e.set]))];
  const clauses = [];
  const base = temporalRule(data, i);
  if (base && yes.every((e) => applies(base, [...e.set]))) clauses.push(base);
  const rank = (k) => (/^(count|burst|since)/.test(k) ? 1 : /^age/.test(k) ? 3 : 2);
  for (const subset of [yes, ...yes.map((e) => [e])]) {
    if (!no.length || subset.every((e) => clauses.some((c) => holds(c, e.set)))) continue;
    const stable = keys.flatMap((k) =>
      subset.every((x) => x.set.has(k)) ? [k] : subset.every((x) => !x.set.has(k)) ? ['!' + k] : [],
    );
    const candidates = stable
      .map((k) => ({ k, miss: no.filter((x) => !holds([k], x.set)) }))
      .filter((x) => x.miss.length);
    let left = no,
      need = [];
    while (left.length && need.length < 3) {
      const order = candidates
        .map(({ k, miss }) => ({ k, cover: left.filter((x) => miss.includes(x)).length }))
        .sort((a, b) => b.cover - a.cover || rank(a.k) - rank(b.k));
      if (!order[0]?.cover) break;
      const k = order[0].k;
      need.push(k);
      left = left.filter((x) => holds([k], x.set));
    }
    if (!left.length) clauses.push(need);
  }
  const seeds = pos.map((r) => r.path);
  return { i, clauses, seeds, negatives: neg.map((r) => id(r.path)), base };
}
export function programs(rows) {
  return [...new Set(rows.filter((r) => r.pass).map((r) => r.i))].map((i) => induceFinish(rows, i));
}
// Each program supplies the relevant action alphabet and an upper bound.
// Include reordered pairs to repair a broken order; bound the longer
// search by the subsequences of observed preparations.
export function complete(rule, path, budget, { avoid = [], partial = false } = {}) {
  if (budget < 1) return [];
  const allowed = new Set(rule.seeds.flat());
  const candidates = new Map();
  function offer(tail) {
    if (tail.length >= budget) return;
    const prefix = [...path, ...tail],
      key = id(prefix);
    if (candidates.has(key) || rule.negatives.includes(key)) return;
    if (avoid.includes(id([...prefix, rule.i]))) return;
    const set = clocks(prefix, rule.i),
      need = rule.clauses.find((c) => holds(c, set));
    const anchored = rule.seeds.some((p) => id(p) === key);
    if (!need && !anchored && !partial) return;
    const cost = rule.seeds.reduce((best, s) => {
      // Longest common suffix with a positive preparation.
      let k = 0;
      while (k < Math.min(s.length, prefix.length) && s.at(-1 - k) === prefix.at(-1 - k)) k++;
      return Math.min(best, s.length - k);
    }, Infinity);
    candidates.set(key, { path: [...tail, rule.i], need: need ?? null, anchored, cost });
  }
  offer([]);
  for (const s of rule.seeds) for (const p of parts(s)) offer(p);
  for (const a of allowed) for (const b of allowed) offer([a, b]);
  return [...candidates.values()].sort((a, b) => a.path.length - b.path.length || a.cost - b.cost);
}
