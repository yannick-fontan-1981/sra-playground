import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { run } from './native.mjs';
const evidence = [];
for (const name of ['RLAI', 'RSRV', 'RSRV-replication']) {
  const { code, paired } = JSON.parse(readFileSync(new URL(name + '.json', import.meta.url)));
  // Include every changed result, including the worlds that flip under forgetting.
  for (const row of paired.filter((r) => r[4] < 0 || r[6] < 0)) {
    const cfg = row.slice(0, 4);
    const previous = await run(code, cfg, { control: false });
    assert.equal(previous.state, row[4] < 0 ? 'GAME_OVER' : 'WIN');
    const current = await run(code, cfg);
    assert.equal(current.state, 'WIN');
    assert.equal(current.count, row[8]);
    assert.equal(current.steps.filter((s) => s.reused).length, row[9]);
    evidence.push({ previous, current });
    console.log(name, cfg, previous.state, current.count, row[9]);
  }
}
writeFileSync(new URL('gains.json', import.meta.url), JSON.stringify(evidence, null, 2) + '\n');
