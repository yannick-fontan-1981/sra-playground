import { splitContext, recallContext } from '../../../../../src/gsa/hidden-contrast.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { replays } from './an289-receipts.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import assert from 'node:assert/strict';
const tests = unpack('AN426'),
  original = unpack('AN406'),
  results = [];
for await (const g of replays()) {
  const law = read('AN396-hypotheses.json').laws.find((t) => t.code === g.code);
  if (!law) continue;
  const action = (t) => hash(g.effects[law.refs[t.context]][1]);
  const publicInput = (t) => ({
    ref: t.sig,
    scene: t.events.at(-1)?.scene,
    events: t.events,
    action: action(t),
  });
  const unseen = tests.find((r) => r.code === g.code).trials;
  const earlier = original.find((r) => r.code === g.code).trials;
  const used = new Set(
    [...earlier.filter((t) => ['test', 'probe', 'shift'].includes(t.kind)), ...unseen].map((t) => t.sig),
  );
  const training = earlier.filter((t) => !used.has(t.sig) && t.actual);
  const models = [...Map.groupBy(training, (t) => hash([action(t), t.events.at(-1).scene])).values()].map(
    (rows) => {
      const examples = rows.map((t) => ({ ...publicInput(t), actual: t.actual }));
      return { first: examples[0].actual, n: rows.length, model: splitContext(examples) };
    },
  );
  const checks = [];
  for (const t of unseen) {
    const x = publicInput(t);
    const m = models.find((b) => b.model.scene === x.scene && b.model.action === x.action);
    if (!m) {
      checks.push({ ref: x.ref, status: 'unbound' });
      continue;
    }
    const result = recallContext(m.model, x);
    const conserved = x.events.every((e) => e.v)
      ? [0, 1].map((j) => x.events.reduce((s, e) => s + e.v[j], 0))
      : null;
    checks.push({
      ref: x.ref,
      ...result,
      conserved,
      hit: !!(result.v && t.actual && equal(result.v, t.actual)),
      old: !!(t.actual && equal(m.first, t.actual)),
    });
  }
  results.push({ code: g.code, models, checks });
  console.log(
    models.map((b) => [b.n, b.model.rules.length]),
    checks.length,
    checks.filter((t) => t.status === 'unbound').length,
    checks.filter((t) => t.old).length,
    checks.filter((t) => t.hit).length,
  );
}
assert.ok(results.length);
publish('AN451.json', { results });
