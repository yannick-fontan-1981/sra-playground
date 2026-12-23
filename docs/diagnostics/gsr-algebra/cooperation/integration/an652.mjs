import assert from 'node:assert/strict';
import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { applies } from '../../../../../src/gsa/local-trigger.mjs';
import { predicate } from '../../../../../src/gsa/functional-trigger.mjs';
import { agrees } from '../../../../../src/gsa/cold-analogy.mjs';
const checks = [];
for (const { idx, a, b, samples } of unpack('AN650')) {
  for (const prefix of new Set(samples.map((r) => r.offset.join('/')))) {
    const train = samples.filter((r) => r.offset.join('/') !== prefix),
      test = samples.filter((r) => r.offset.join('/') === prefix);
    const need = predicate(train);
    const hits = test.filter((r) => r.pass).map((r) => r.k);
    const predictions = need ? test.filter((r) => applies(need, r.facts)).map((r) => r.k) : [];
    const first = test.find((r) => r.k === predictions[0]);
    checks.push({
      idx,
      a,
      b,
      prefix,
      need,
      hits,
      predictions,
      available: test.length,
      correct: !!first?.pass,
      errors: need ? test.filter((r) => r.pass !== applies(need, r.facts)).length : null,
    });
  }
}
const returns = [];
for (const r of [0, 1, 2].flatMap((i) => unpack('AN644-' + i))) {
  const route = r.plan.route;
  if (!route) continue;
  const run = r.branches.analogy.at(-1).events;
  const at = route.path.length - 1,
    x = run[at - 2],
    y = run[at];
  assert.equal(y.i, x.i);
  returns.push({
    code: r.code,
    source: route.source,
    at,
    first: x.effect?.n,
    back: y.effect?.n,
    compatible: agrees(x.effect, y.effect),
    passed: y.pass,
  });
}
publish('AN652.json', { checks, returns });
console.log(
  checks.length,
  checks.filter((r) => r.need).length,
  checks.filter((r) => r.correct).length,
  returns.filter((r) => r.compatible).length,
);
