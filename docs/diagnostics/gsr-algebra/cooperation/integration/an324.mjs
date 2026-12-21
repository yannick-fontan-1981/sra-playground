import { games, examples, read, publish } from './an316-io.mjs';
import { fit, evaluate, predict, equal, boundary } from '../../../../../src/gsa/learn-motion.mjs';
import { value } from '../../../../../src/gsa/observable-properties.mjs';
import assert from 'node:assert/strict';
const data = games(),
  { programs, groups } = read('AN318.json');
const rows = examples(data, 'development');
const train = rows.filter((r) => r.fold % 4 !== 0),
  reserve = rows.filter((r) => r.fold % 4 === 0);
const indices = groups.map((g) => g[0]);
const basic = indices.filter((i) => programs[i].op === 'read');
function select(ids) {
  const candidates = fit(train, programs, ids);
  const ranked = candidates
    .slice(0, 16)
    .map((t) => {
      const check = evaluate(t, programs, reserve);
      return {
        tree: t,
        net: check.total,
        good: Object.values(check.scores).filter((x) => x > 0).length,
        bad: Object.values(check.scores).filter((x) => x < 0).length,
      };
    })
    .sort((a, b) => b.net - a.net || a.bad - b.bad || a.tree.cost - b.tree.cost);
  const selected = ranked.find((c) => c.net > 0 && c.good >= 2);
  return { tested: candidates.length, ranked, selected: selected?.tree ?? null };
}
const found = select(indices.filter((i) => !basic.includes(i)));
const known = select(basic);
const tree = found.selected;
const proposal = tree ?? found.ranked[0]?.tree;
const ablation = evaluate(proposal, programs, reserve);
const calibration = evaluate(proposal, programs, train);
const witness = (key) => {
  const r = rows.find((x) => x.key === key);
  if (!r) return null;
  return {
    key,
    code: r.code,
    step: r.i,
    predicted: predict(proposal, programs, r),
    before: boundary(r),
    actual: r.actual,
  };
};
const external = read('AN301-principles.json');
assert.ok(external.some((p) => p.when.join() === 'outside' && p.predict === 'stay'));
const comparison = {};
for (const g of data.filter((g) => g.split === 'development' && g.fold % 4 === 0)) {
  for (const r of g.rows) {
    const all = predict(tree, programs, r);
    for (const [k, v] of Object.entries({
      individual: r.step,
      llm: boundary(r),
      induction: r.outside ? r.step : all,
      combined: all,
    })) {
      comparison[k] = (comparison[k] ?? 0) + Number(equal(v, r.actual));
    }
  }
}
// Negative control rotates measurements, keeping labels and occasions fixed.
const rotated = reserve.map((r, i) => ({ ...r, fields: reserve[(i + 1) % reserve.length].fields }));
const result = {
  train: train.length,
  reserve: reserve.length,
  found,
  known,
  probe: {
    expression: proposal && programs[proposal.id],
    removed: 0,
    net: ablation.total,
    permuted: evaluate(proposal, programs, rotated).total,
    trainGain: calibration.total,
    positive: witness(calibration.wins[0]),
    negative: witness(calibration.losses[0]),
    trainByFold: calibration.scores,
  },
  comparison,
  external: { human: 'none supplied', llm: 'outside only, other two require paired inputs' },
};
publish('AN324.json', result);
console.log(train.length, reserve.length, found.tested, JSON.stringify(result.probe).slice(0, 230));
console.log(JSON.stringify({ selected: tree, basic: known.selected, comparison }));
