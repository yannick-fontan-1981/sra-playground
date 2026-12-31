// Separate matched timing study. Memory figures refer to the Node process,
// including the public host. They are neither the native engine's peak nor
// a per-decision allocation count.
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { pilot, transfer, execute, metrics } from './openings.mjs';
import { policy } from './evolution.mjs';
import { policy as composition } from './composition.mjs';
import { policy as partnership } from './partnership.mjs';
const protocol = process.argv[3] ?? 'AC9b';
assert(['AC9b', 'AC9c', 'AC10a', 'AC11a'].includes(protocol));
const options =
  protocol === 'AC11a'
    ? partnership
    : protocol === 'AC10a'
      ? composition
      : protocol === 'AC9c'
        ? policy
        : {};
const cases = protocol === 'AC9b' ? pilot : [...pilot, ...transfer];

if (typeof global.gc !== 'function') throw Error('Use --expose-gc for the retained-size comparison');
const size = () => {
  global.gc();
  const { heapUsed, rss, external } = process.memoryUsage();
  return { heapUsed, rss, external };
};
const sessions = [],
  pooled = { model: [], direct: [] };
const seals = {};
for (const [index, code] of cases.entries()) {
  const order = index % 2 ? ['direct', 'model', 'model', 'direct'] : ['model', 'direct', 'direct', 'model'];
  for (const name of order) {
    const start = size(),
      t = performance.now();
    let run = await execute(code, { ...options, direct: name === 'direct' });
    const whole = performance.now() - t;
    const { diagnostics } = run;
    const { hash, won, cpuUs, elapsedMs } = run.row;
    const n = run.row.steps.length;
    seals[code] ??= hash;
    assert.equal(seals[code], hash);
    assert.equal(run.row.proof.count, n);
    const kept = size();
    pooled[name].push(...diagnostics);
    sessions.push({
      code,
      name,
      won,
      n,
      hash,
      cpuUs,
      elapsedMs,
      whole,
      start,
      kept,
      heapRetainedWithTrace: kept.heapUsed - start.heapUsed,
      ...metrics(diagnostics)
    });
    run = undefined;
  }
}
const total = Object.fromEntries(Object.entries(pooled).map(([k, v]) => [k, metrics(v)]));
const report = { protocol, options, node: process.version, sessions, total };
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
for (const [name, { series }] of Object.entries(total)) {
  const { total, other, consultation, excludingSensors } = series;
  console.log(name, { total, other, consultation, excludingSensors });
}
