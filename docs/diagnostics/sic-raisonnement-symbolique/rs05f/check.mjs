import assert from 'node:assert/strict';
import { writeFileSync, readFileSync } from 'node:fs';
import { run } from './native.mjs';
const reports = [];
for (const file of ['RLAI', 'RSRV', 'RSRV-replication']) {
  const { code, witnesses, paired } = JSON.parse(readFileSync(new URL(file + '.json', import.meta.url)));
  for (const config of Object.values(witnesses)) {
    const score = paired.find((row) => config.every((x, i) => row[i] === x));
    for (const side of [config[2], 1 - config[2]]) {
      const cfg = [...config];
      cfg[2] = side;
      const report = await run(code, cfg, { single: side === config[2] });
      assert.equal(report.state, 'WIN');
      assert.equal(report.count, paired.find((row) => cfg.every((x, i) => row[i] === x))[8]);
      if (side === config[2]) {
        assert.ok(score[4] < 0 && score[6] < 0);
        assert.equal(report.steps.filter((s) => s.reused).length, 1);
      }
      reports.push(report);
      console.log(
        code,
        cfg,
        report.count,
        report.steps.some((s) => s.reused),
      );
    }
  }
}
const bad = await run('RLAI', [2, 3, 0], { broken: true });
assert.equal(bad.status, 'error');
assert.match(bad.message, /UNDO must restore/);
assert.equal(bad.count, 2);
for (const option of [{ control: false }, { exposed: false }, { cap: 3 }]) {
  const r = await run('RLAI', [2, 3, 0], option);
  assert.equal(r.state, 'GAME_OVER');
  assert.ok(!r.steps.some((s) => s.undo));
}
for (const code of ['RLAI', 'RSRV']) {
  const r = await run(code);
  assert.equal(r.credits, 6);
  assert.equal(r.state, 'WIN');
  const old = JSON.parse(readFileSync(new URL('../rs05e/' + code + '-natif.json', import.meta.url)));
  assert.deepEqual(
    r.steps.map((s) => [s.level, s.xy, s.index]),
    old.events.map((s) => [s.level, [s.action.x, s.action.y], s.index]),
  );
  reports.push(r);
  console.log(code, r.count);
}
writeFileSync(new URL('tickets.json', import.meta.url), JSON.stringify(reports, null, 2) + '\n');
