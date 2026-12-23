import assert from 'node:assert/strict';
import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import {
  discriminate,
  inducePreference,
  preference,
  testConcept,
} from '../../../../../src/gsa/concept-invention.mjs';
const cat = (n) => [0, 1, 2].flatMap((i) => unpack('AN' + n + '-' + i));
const data = cat(728);
assert.deepEqual(
  data.map((g) => ({ ...g, examples: g.examples.map(({ measures, ...t }) => t) })),
  cat(725),
);
const rows = data.flatMap((g) => g.examples);
const signature = (t) =>
  JSON.stringify([
    t.menu,
    t.role,
    [...t.facts, ...t.relations, ...t.trace.map(([r, e], i) => [i, r, e].join('/'))].sort(),
  ]);
function errors(rules) {
  const bins = Map.groupBy(
    rows,
    (t) => signature(t) + JSON.stringify(rules.map((q) => testConcept(q, t.measures))),
  );
  return [...bins.values()].reduce(
    (s, a) => s + Math.min(a.filter((t) => t.pass).length, a.filter((t) => !t.pass).length),
    0,
  );
}
const clashes = [...Map.groupBy(rows, signature).values()].flatMap((a) =>
  a.filter((x) => x.pass).flatMap((x) => a.filter((y) => !y.pass).map((y) => [x.measures, y.measures])),
);
const typed = !process.argv.includes('--untyped');
const partition = discriminate(
  rows.map((t) => t.measures),
  clashes,
  8,
  typed,
);
const curve = Array.from({ length: partition.rules.length + 1 }, (_, i) =>
  errors(partition.rules.slice(0, i)),
);
const kind = (t) =>
  t.measures.area !== undefined ? 'pointer' : t.measures.heading !== undefined ? 'axis' : 'other';
const pairs = data.flatMap(({ examples, fold }) => {
  const options = examples.filter((x) => ['reference', 'last'].includes(x.method));
  assert.equal(new Set(options.map((x) => x.view)).size, 1);
  return options
    .filter((t) => t.pass)
    .flatMap((x) =>
      options
        .filter((y) => !y.pass && kind(x) === kind(y))
        .map((y) => ({ a: x.measures, b: y.measures, kind: kind(x), fold })),
    );
});
const folds = [...new Set(data.map((t) => t.fold))];
const library = {},
  scores = {};
for (const k of ['axis', 'pointer']) {
  const set = pairs.filter((t) => t.kind === k);
  const byGroup = [];
  for (const f of [null, ...folds]) {
    const rules = inducePreference(
      set.filter((t) => t.fold !== f),
      typed,
    );
    assert.ok(rules.every((t) => !t.sources.includes(f)));
    (library[String(f)] ??= {})[k] = rules;
    const changes = set
      .filter((t) => t.fold === f)
      .map(({ a, b }) => Math.sign(preference(rules, a) - preference(rules, b)));
    if (changes.length)
      byGroup.push({
        fold: f,
        n: changes.length,
        good: changes.filter((x) => x > 0).length,
        bad: changes.filter((x) => x < 0).length,
      });
  }
  const sum = (k) => byGroup.reduce((s, g) => s + g[k], 0);
  scores[k] = {
    n: sum('n'),
    good: sum('good'),
    bad: sum('bad'),
    macro: byGroup.length
      ? byGroup.reduce((s, g) => s + 0.5 + (0.5 * (g.good - g.bad)) / g.n, 0) / byGroup.length
      : null,
    byGroup,
  };
}
publish(typed ? 'AN729.json' : 'AN729-untyped.json', {
  curve,
  clashes: clashes.length,
  partition,
  library,
  scores,
});
console.log('curve', JSON.stringify(curve));
for (const [k, v] of Object.entries(scores))
  console.log(k, v.n, v.good, v.bad, v.macro, library.null[k].map((t) => t.left + '<=' + t.right).join(','));
