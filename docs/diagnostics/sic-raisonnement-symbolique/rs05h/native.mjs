import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/rs05f/native.mjs'))
      r.source = String(r.source).replace(
        'step.models = d.models;',
        'step.models = d.models; step.information=d.information;',
      );
    return r;
  },
});
const { run } = await import('../rs05f/native.mjs');
hook.deregister();
const reports = [];
for (const code of ['RLAI', 'RSRV']) {
  const { records } = JSON.parse(readFileSync(new URL(code + '.json', import.meta.url)));
  for (const target of ['invest', 'common']) {
    const sample = records.find(
      (r) => r[3] === target && (target === 'invest' ? r[4][1] < 0 && r[7][2] : r[6][0] !== r[7][0]),
    );
    assert.ok(sample);
    const pair = [];
    for (const side of [0, 1]) {
      const [level, seed] = sample;
      const report = await run(code, [level, seed, side, 2], { single: true });
      assert.equal(report.state, 'WIN');
      const expected = records.find((r) => r[0] === level && r[1] === seed && r[2] === side);
      assert.equal(report.count, expected[7][1]);
      assert.equal(report.steps[0].information.decision, target);
      if (expected[7][2]) assert.ok(report.steps.some((s) => s.reused));
      pair.push(report);
    }
    assert.deepEqual(pair[0].steps[0].xy, pair[1].steps[0].xy);
    if (target === 'invest') {
      assert.ok(pair.some((r) => r.steps.some((s) => s.reused)));
      assert.deepEqual(
        pair.map((r) => r.steps.find((s) => s.models?.length === 1)?.models),
        [[0], [1]],
      );
    }
    console.log(
      code,
      target,
      pair.map((r) => r.count),
    );
    reports.push(...pair);
  }
}
writeFileSync(new URL('receipts.json', import.meta.url), JSON.stringify(reports, null, 2) + '\n');
