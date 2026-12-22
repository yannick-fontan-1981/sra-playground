import { chooseDifference } from './contrast-transfer.mjs';
import { induce, inspect } from './applicability.mjs';
import { equal } from './learn-motion.mjs';
// Evaluate every distinct alternative once. Exact recall is the fallback.
function choices(row, p) {
  const result = [];
  for (const v of [p.S, p.U]) {
    if (equal(v, p.E) || result.some((o) => equal(o.v, v))) continue;
    const example = row.options.find((o) => equal(o.v, v));
    result.push({
      v,
      t: { ...example.t, weighted: equal(v, p.S), raw: equal(v, p.U), multiple: row.options.length > 1 },
    });
  }
  return result;
}
export function fitArbiter(games, tree, folds) {
  const training = [];
  for (const g of games) {
    if (g.split !== 'development' || !folds.includes(g.fold)) throw Error('unexpected family');
    for (const { actual, ...r } of g.rows) {
      const p = chooseDifference(r, tree);
      for (const c of choices(r, p))
        training.push({
          ref: r.ref,
          prefix: r.prefix,
          f: g.fold,
          t: c.t,
          y: Number(equal(c.v, actual)) + 2 * Number(equal(p.E, actual)),
        });
    }
  }
  const events = Map.groupBy(training, (r) => r.prefix);
  for (const t of events.values()) for (const e of t) e.w = 1 / t.length;
  const guard = induce(training);
  if (guard.interrupted) throw Error('budget');
  return { folds, guard, count: training.length, events: events.size };
}
export function arbitrate(row, tree, arbiter) {
  const p = chooseDifference(row, tree);
  let best = null;
  for (const c of choices(row, p)) {
    const leaf = inspect(arbiter.guard.tree, c.t);
    if (leaf.use && (!best || leaf.gain > best.leaf.gain)) best = { ...c, leaf };
  }
  const A = best?.v ?? p.E;
  const branch = !best ? 'local' : equal(p.S, p.U) ? 'shared' : equal(A, p.S) ? 'weighted' : 'raw';
  return { A, S: p.S, U: p.U, E: p.E, K: p.K, branch, decision: p.decision, guard: best?.leaf.path };
}
