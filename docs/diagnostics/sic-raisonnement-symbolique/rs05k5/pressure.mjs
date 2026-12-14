// Recorded native commands and credits. Do not charge the prefix twice.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const input = JSON.parse(readFileSync(new URL('../rs05g/replays.json', import.meta.url)));
const result = [];
for (const name of ['direct', 'final', 'before', 'reset']) {
  const t = input[name],
    n = t.counts[1];
  assert.equal(t.counts[0], 73);
  assert.ok(t.credits >= 2);
  assert.equal(t.commands.length, n);
  assert.deepEqual(t.commands.slice(0, 46), input.direct.commands.slice(0, 46));
  assert.equal(t.checks[1][0], 46);
  if (name !== 'direct') {
    assert.deepEqual(t.commands.slice(0, 61), input.final.commands.slice(0, 61));
    assert.equal(t.checks[2][0], 61);
  }
  result.push({
    name,
    level: n,
    fromL1: 73 + n,
    fromOpening: n - 46,
    extra: n - input.direct.counts[1],
    omissionVerified: name !== 'direct',
    undo: t.commands.filter((c) => c === 'undo').length,
    reset: t.commands.filter((c) => c === 'reset').length,
  });
}
console.log(JSON.stringify(result, null, 2));
