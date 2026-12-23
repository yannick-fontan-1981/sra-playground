import assert from 'node:assert/strict';
import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { induce, grade, forecast } from '../../../../../src/gsa/learned-progress.mjs';
const cat = (n) => [0, 1, 2].flatMap((i) => unpack('AN' + n + '-' + i));
const raw = cat(717),
  aug = cat(725);
const rows = aug.flatMap((g, i) => {
  assert.deepEqual(
    g.examples.map(({ relations, ...x }) => x),
    raw[i].examples,
  );
  return g.examples.map((t) => ({ ...t, fold: g.fold, label: t.pass ? 'win' : 'failed' }));
});
const variants = {
  constant: (t) => [],
  facts: (t) => t.facts,
  trace: (t) => t.facts.concat(t.trace.map(([role, e], i) => [i, role, e].join('/'))),
  relations: (t) => t.facts.concat(t.relations),
  both: (t) => variants.trace(t).concat(t.relations),
};
const result = {};
for (const [name, f] of Object.entries(variants)) {
  const sample = rows.map((t) => ({ ...t, facts: f(t) }));
  const bins = [
    ...Map.groupBy(sample, (t) => JSON.stringify([t.menu, t.role, [...t.facts].sort()])).values(),
  ];
  const minErrors = bins.reduce(
    (s, x) => s + Math.min(x.filter((t) => t.pass).length, x.filter((t) => !t.pass).length),
    0,
  );
  const folds = [...new Set(sample.map((t) => t.fold))];
  const cv = folds.map((fold) => {
    const tree = induce(
      sample.filter((t) => t.fold !== fold),
      name === 'constant' ? 0 : 4,
    );
    const test = sample.filter((t) => t.fold === fold);
    for (const t of test) assert.ok(!forecast(tree, t).groups.includes(fold));
    return { fold, ...grade(tree, test) };
  });
  const sum = (k) => cv.reduce((s, t) => s + t[k], 0);
  result[name] = {
    minErrors: name === 'constant' ? undefined : minErrors,
    loss: sum('loss') / cv.length,
    tp: sum('tp'),
    fp: sum('fp'),
    fn: sum('fn'),
    cv,
  };
  console.log(name, result[name].minErrors, result[name].loss, sum('tp'), sum('fp'));
}
publish('AN726.json', result);
