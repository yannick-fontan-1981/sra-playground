// Join a supplementary run to the original receipt only on exact log equality.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { load } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
const [raw, out, ...trials] = process.argv.slice(2);
const results = {};
for (const prefix of trials) {
  const replay = JSON.parse(readFileSync(prefix));
  const { code } = replay;
  const path = readdirSync(raw, { recursive: true }).find((f) => f.endsWith(code + '.meter.json'));
  const base = load(
    join(raw, path.slice(0, -5)),
    catalog.find((g) => g.code === code),
    'meter',
  );
  const lines = (file) => readFileSync(file, 'utf8').trim().split('\n').map(JSON.parse);
  assert.equal(replay.trace, base.r.trace);
  assert.deepEqual(lines(prefix + '.' + code + '.meter'), base.rows);
  const omitLatency = (list) => list.map((e) => (e[0] === 'answer' ? [e[0], e[1], ...e.slice(3)] : e));
  assert.deepEqual(omitLatency(lines(prefix + '.' + code + '.meter.events')), omitLatency(base.events));
  results[code] = {
    trace: replay.trace,
    picks: lines(prefix + '.picks'),
    levels: replay.levelStats.map((l) => l.ms),
  };
}
writeFileSync(out, JSON.stringify(results, null, 2) + '\n');
