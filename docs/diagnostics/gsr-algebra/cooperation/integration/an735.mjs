import assert from 'node:assert/strict';
import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { applies, invent, support, modality } from '../../../../../src/gsa/victory-concepts.mjs';
const cat = (n) => [0, 1, 2].flatMap((i) => unpack('AN' + n + '-' + i));
const data = cat(728),
  crossed = cat(734);
const sum = (rs, f) => rs.reduce((s, x) => s + Number(f(x)), 0);
const tables = { unavailable: 0, bothLose: 0, rescue: 0, firstOnly: 0, bothWin: 0 };
const rules = [],
  validation = [],
  outcomes = [];
assert.equal(data.length, crossed.length);
for (const [i, g] of data.entries()) {
  const p = crossed[i];
  assert.equal(p.idx, g.idx);
  assert.equal(p.fold, g.fold);
  assert.ok(p.first.pass && !p.other.pass);
  const rule = invent(g);
  const tests = g.examples
    .filter((r) => ['remove', 'pair', 'swap'].includes(r.method))
    .map((r) => ({ m: r.measures, pass: r.pass, source: r.method }));
  for (const { keep, cross } of p.edits) {
    if (!cross) {
      tables.unavailable++;
      continue;
    }
    tables[keep.pass ? (cross.pass ? 'bothWin' : 'firstOnly') : cross.pass ? 'rescue' : 'bothLose']++;
    tests.push({ ...cross, source: 'cross' });
  }
  const judge = { witness: i, rule, tp: 0, fp: 0, fn: 0, tn: 0, unknown: 0 };
  if (rule) {
    for (const t of tests) {
      const pred = applies(rule, t.m);
      if (pred === null) judge.unknown++;
      else judge[pred ? (t.pass ? 'tp' : 'fp') : t.pass ? 'fn' : 'tn']++;
    }
    // Both positive and negative evidence are needed. Avoid accepting
    // vacuous rules or treating abstentions as a correct prediction.
    const qualified =
      rule.covered === rule.negatives &&
      judge.unknown === 0 &&
      judge.tp > 0 &&
      judge.tn > 0 &&
      judge.fn === 0 &&
      judge.fp === 0;
    rules.push({ ...rule, qualified });
  }
  validation.push(judge);
  outcomes.push(...[p.other, ...p.edits.flatMap((t) => [t.keep, t.cross])].filter(Boolean));
}
const summary = {
  tables,
  calls: sum(crossed, (p) => p.calls),
  rules: rules.length,
  perfectFit: rules.filter((t) => t.covered === t.negatives).length,
  qualified: rules.filter((t) => t.qualified).length,
  failures: outcomes.filter((t) => !t.pass).length,
  visibleFailures: outcomes.filter((t) => !t.pass && t.changed).length,
};
for (const k of ['tp', 'fp', 'fn', 'tn', 'unknown']) summary[k] = sum(validation, (t) => t[k]);
publish('AN735.json', { summary, validation });
const stats = {};
for (const [name, library] of [
  ['all', rules],
  ['qualified', rules.filter((t) => t.qualified)],
]) {
  const pairs = [];
  for (const g of data) {
    const others = library.filter((t) => t.fold !== g.fold);
    const terminal = g.examples.filter((t) => ['reference', 'last'].includes(t.method));
    for (const x of terminal.filter((t) => t.pass)) {
      for (const y of terminal.filter((t) => !t.pass && modality(t.measures) === modality(x.measures))) {
        const a = support(others, x.measures),
          b = support(others, y.measures);
        assert.ok(![...a.from, ...b.from].includes(g.fold));
        pairs.push({ fold: g.fold, d: Math.sign(a.score - b.score) });
      }
    }
  }
  const byFold = [...Map.groupBy(pairs, (t) => t.fold)].map(([fold, rs]) => ({
    fold,
    n: rs.length,
    good: sum(rs, (t) => t.d > 0),
    bad: sum(rs, (t) => t.d < 0),
  }));
  stats[name] = {
    n: pairs.length,
    good: sum(byFold, (t) => t.good),
    bad: sum(byFold, (t) => t.bad),
    macro: sum(byFold, (t) => 0.5 + (0.5 * (t.good - t.bad)) / t.n) / byFold.length,
    byFold,
  };
}
publish('AN736.json', { rules, stats });
console.log(JSON.stringify(summary));
for (const [k, v] of Object.entries(stats)) console.log(k, v.n, v.good, v.bad, v.macro);
