import assert from 'node:assert/strict';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { instrument } from './laboratoire.mjs';

const file = process.argv[2];
const lines = () =>
  existsSync(file) ? readFileSync(file, 'utf8').trim().split(/\r?\n/).map(JSON.parse) : [];
const present = lines();
let trace = [];
instrument({ capture: (row) => trace.push(row) });
const { run } = await import('../rs05f/native.mjs');
async function play(code, cfg, cap, forget = false) {
  const key = JSON.stringify([code, cfg ?? null, cap, forget]);
  const prior = present.find((r) => r.key === key);
  if (prior) return prior;
  globalThis.withdrawDetour = forget;
  trace = [];
  const start = Date.now();
  const result = await run(code, cfg, { cap });
  const row = { key, cap, forget, ms: Date.now() - start, result, trace };
  appendFileSync(file, JSON.stringify(row) + '\n');
  console.log(code, cfg ?? 'normal', cap, forget, result.credits, result.count, result.state, trace.length);
  return row;
}
for (const code of ['RLAI', 'RSRV']) await play(code, undefined, 50);
for (const batch of ['RLAI', 'RSRV', 'RSRV-replication']) {
  const { code, paired } = JSON.parse(readFileSync(new URL('../rs05f/' + batch + '.json', import.meta.url)));
  // All archived configurations with a useful Undo. Add one full recovery
  // and one extra ordinary command to the known successful budget.
  for (const row of paired.filter((q) => q[9] === 1)) {
    const config = row.slice(0, 4);
    const cap = row[8] + 2;
    const standard = await play(code, config, cap);
    if (!standard.result.steps.some((q) => q.undo)) continue;
    await play(code, config, cap, true);
    await play(code, [config[0], config[1], 1 - config[2], config[3]], cap);
  }
}
