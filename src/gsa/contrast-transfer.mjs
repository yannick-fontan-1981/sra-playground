import { equal } from './learn-motion.mjs';
import { induce, inspect } from './applicability.mjs';
const sum = (a, f) => a.reduce((s, r) => s + f(r), 0);
const gain = (e) => +(e.y === 1) - Number(e.y === 2);
const matches = (e, path) => path.every(([k, b]) => e.t[k] === b);
export function examples(games) {
  const out = [];
  for (const g of games) {
    if (g.split !== 'development') throw Error('held-out data');
    for (const { ref, prefix, actual, L, match, ambiguous, options } of g.rows) {
      if (match || ambiguous) continue;
      for (const { v, t } of options)
        out.push({ ref, prefix, t, y: Number(equal(v, actual)) + 2 * Number(equal(L, actual)), f: g.fold });
    }
  }
  const batches = Map.groupBy(out, (e) => e.prefix);
  for (const group of batches.values()) for (const row of group) row.w = 1 / group.length;
  return out;
}
// Contributions are aggregated over observable events and then over
// recipient families. Repeating a component cannot manufacture a new vote.
function score(rows) {
  const groups = [];
  for (const [fold, group] of Map.groupBy(rows, (e) => e.f)) {
    const events = Map.groupBy(group, (e) => e.prefix);
    const net = sum([...events.values()], (a) => sum(a, gain) / a.length);
    groups.push({ fold, n: events.size, net, rate: net / (events.size + 2) });
  }
  const positive = groups.filter((g) => g.net > 0).length,
    negative = groups.filter((g) => g.net < 0).length;
  const total = sum(groups, (g) => g.rate),
    value = total / (groups.length + 2);
  const worst = (total - Math.max(0, ...groups.map((g) => g.rate))) / (groups.length + 1);
  return { positive, negative, value, worst, events: sum(groups, (g) => g.n), groups };
}
export function learnDifferences(rows) {
  const model = induce(rows);
  if (model.interrupted) throw Error('budget');
  function explain(node) {
    if (node.test) {
      explain(node.no);
      explain(node.yes);
      return;
    }
    const arm = rows.filter((e) => matches(e, node.path));
    node.credit = score(arm);
    node.comparisons = node.path.map(([k, b]) => {
      const other = rows.filter(
        (e) =>
          e.t[k] === !b &&
          matches(
            e,
            node.path.filter(([key]) => key !== k),
          ),
      );
      const opp = score(other),
        common = opp.groups.flatMap((g) => {
          const paired = node.credit.groups.find((q) => q.fold === g.fold);
          return paired ? [paired.rate - g.rate] : [];
        });
      return {
        field: k,
        when: b,
        n: opp.events,
        contrast: node.credit.value - opp.value,
        shared: common.length,
        paired: common.length ? sum(common, (x) => x) / common.length : null,
        contrary: other.find((e) => gain(e) < 0)?.ref,
      };
    });
  }
  explain(model.tree);
  return model;
}
const best = (items, key) => items.reduce((a, b) => (!a || b[key] > a[key] ? b : a), null);
export function chooseDifference(row, model, omit = null) {
  if ('actual' in row) throw Error('future');
  const { B, L, match, options, ambiguous } = row;
  const E = ambiguous ? B : (match ?? L);
  const defaults = { E, U: E, K: E, T: E, S: E, P: E };
  if (match || ambiguous || !options.length)
    return { ...defaults, decision: ambiguous ? 'suspend' : match ? 'exact' : 'local' };
  const considered = options.map(({ v, i, t }) => {
    const leaf = inspect(model.tree, omit ? { ...t, [omit]: null } : t);
    if (leaf.missing) return { v, i, missing: leaf.missing };
    const { positive, negative, worst, value, events } = leaf.credit;
    const supported = positive >= 3 && positive > negative && worst >= 0.2 && leaf.gain > 0;
    return {
      v,
      i,
      path: leaf.path,
      raw: leaf.gain,
      usable: leaf.use,
      score: value,
      supported,
      worst,
      events,
    };
  });
  const valid = considered.filter((o) => !o.missing);
  const chosen = best(
    valid.filter((c) => c.supported),
    'score',
  );
  const unweighted = best(
    valid.filter((c) => c.raw >= 0.2 && c.usable),
    'raw',
  );
  const raw = best(
    valid.filter((c) => c.usable),
    'raw',
  );
  const simple = options.find((c) => c.t.place);
  return {
    E,
    K: simple?.v ?? E,
    U: unweighted?.v ?? E,
    T: raw?.v ?? E,
    S: chosen?.v ?? E,
    P: options[0].v,
    decision: chosen ? 'transfer' : 'abstain',
    chosen,
    considered,
  };
}
