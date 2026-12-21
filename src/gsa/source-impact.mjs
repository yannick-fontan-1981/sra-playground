import { equal } from './learn-motion.mjs';
import { frames, guardKey, complexity } from './vector-laws.mjs';
import { moves } from './observable-properties.mjs';

// Attribute only what changes the decision. The intervention holds the public
// state, the alternative set and previous vetoes fixed. It does not replay
// the world, nor can it prove that a cause in that world has been identified.
export function contributions(journal, pool) {
  const ids = new Map(journal.programs.map((p, i) => [JSON.stringify(p), i]));
  const grouped = new Map(),
    seen = new Set();
  for (const e of journal.events) {
    if (seen.has(e.ref)) continue;
    seen.add(e.ref);
    for (const when of frames(e)) {
      const k = guardKey(when);
      if (!grouped.has(k)) grouped.set(k, []);
      grouped.get(k).push(e);
    }
  }
  const byRule = new Map();
  for (const [key, { when, law }] of Object.entries(pool)) {
    const index = ids.get(JSON.stringify(law));
    if (index === undefined) throw Error('unknown transformation');
    const entries = new Map();
    for (const e of grouped.get(guardKey(when)) ?? []) {
      const hit = e.hits.includes(index),
        loss = e.misses.includes(index);
      if (!hit && !loss) continue;
      const count = entries.get(e.fold) ?? { net: 0, proof: false };
      count.net += +hit - Number(loss);
      count.proof ||= hit;
      entries.set(e.fold, count);
    }
    byRule.set(key, { entries, cost: complexity(law), specificity: when.length });
  }
  return byRule;
}
export function withdraw(x, ledger, source) {
  let first;
  for (const c of x.candidates) {
    const { entries, specificity, cost } = ledger.get(c.key);
    const evidence = entries.get(source);
    const score = c.score - (evidence?.net ?? 0);
    if (c.support - Number(!!evidence?.proof) < 2 || score + (cost - 1) * 0.5 < 2 || score <= 0) continue;
    if (
      !first ||
      specificity > first.specificity ||
      (specificity === first.specificity &&
        (score > first.score || (score === first.score && cost < first.cost)))
    )
      first = { v: c.v, cost, specificity, score };
  }
  return first?.v ?? x.B;
}
const context = (x, c) =>
  [c.key, x.relation.action, x.relation.edge, moves(x.B), x.relation.matched].join('/');
export function contrasts(groups, ledger, folds) {
  const impacts = [];
  for (const g of groups) {
    if (!folds.includes(g.fold) || g.split !== 'development') throw Error('out of training');
    for (const { actual, ...x } of g.rows) {
      if (!x.candidates.length) continue;
      if (!equal(withdraw(x, ledger, null), x.D)) throw Error('changed baseline');
      for (const source of folds) {
        if (source === g.fold) continue;
        const v = withdraw(x, ledger, source);
        if (equal(v, x.D)) continue;
        impacts.push({
          source,
          target: g.fold,
          prefix: x.prefix,
          context: context(x, x.candidates[0]),
          ref: x.ref,
          effect: +equal(x.D, actual) - Number(equal(v, actual)),
          movement: +(moves(x.D) === moves(actual)) - Number(moves(v) === moves(actual)),
        });
      }
    }
  }
  return impacts;
}
// Credit to a source is averaged first within a prefix, then within an
// independent recipient, with two neutral recipients of shrinkage.
export function credit(impacts) {
  function estimate(rows) {
    const groups = Map.groupBy(rows, (e) => e.target);
    let gain = 0,
      activity = 0;
    for (const a of groups.values()) {
      const prefixes = Map.groupBy(a, (e) => e.prefix);
      for (const t of prefixes.values()) {
        gain += t.reduce((s, e) => s + e.effect, 0) / t.length / prefixes.size;
        activity += t.reduce((s, e) => s + e.movement, 0) / t.length / prefixes.size;
      }
    }
    const n = groups.size;
    return { n, gain: gain / (n + 2), activity: activity / (n + 2) };
  }
  return Object.fromEntries(
    [...Map.groupBy(impacts, (e) => e.source)].map(([source, rows]) => [
      source,
      {
        prior: estimate(rows),
        cases: Object.fromEntries([...Map.groupBy(rows, (e) => e.context)].map(([k, t]) => [k, estimate(t)])),
      },
    ]),
  );
}
export function relevance(x, c, ledger, book, excluded) {
  let benefit = 0,
    activity = 0,
    n = 0;
  for (const [source, e] of ledger.get(c.key).entries) {
    if (!e.proof || excluded === source) continue;
    const entry = book[source];
    const v = entry?.cases[context(x, c)];
    n++;
    if (v) {
      benefit += v.gain;
      activity += v.activity;
    }
  }
  if (n !== c.support) throw Error('unmatched source population');
  return { benefit: benefit / n, activity: activity / n };
}
