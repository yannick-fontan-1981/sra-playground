import { observedPeriod } from '../../../../src/sic/phase-continuation.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
function direct(samples, confirmation) {
  const origin = samples[0];
  for (let length = 2; length + confirmation <= samples.length; length++) {
    if (samples[length] !== origin || !samples.slice(0, length).some((mask) => mask !== origin)) continue;
    if (samples.every((mask, i) => i < length || mask === samples[i - length])) return length;
  }
  return 0;
}
let cases = 0,
  positive = 0;
for (const [base, max] of [
  [2, 15],
  [3, 9],
])
  for (let length = 1; length <= max; length++)
    for (let i = 0; i < base ** length; i++) {
      const samples = [...i.toString(base).padStart(length, '0')];
      for (const size of [1, 3, 5, 9]) {
        const measured = observedPeriod(samples, size);
        assert.equal(measured, direct(samples, size));
        cases++;
        if (measured) positive++;
      }
    }
const archive = JSON.parse(gunzipSync(readFileSync(process.argv[2])));
assert.equal(archive.sourceSha, '195f23c161021d9e74001a7eefbc99e63adbf5ea');
let tested = 0,
  known = 0;
for (const e of archive.examples) {
  const clock = e.choice.facts.timing;
  if (!clock) continue;
  const samples = Array.from(
    { length: clock.elapsed + 1 },
    (_, i) => clock.samples[i % clock.samples.length],
  );
  assert.equal(observedPeriod(samples, 9), direct(samples, 9));
  assert.equal(observedPeriod(samples, 9), clock.period);
  tested++;
  if (clock.period) known++;
}
assert.equal(tested, 65);
assert.equal(known, 14);
console.log(JSON.stringify({ cases, positive, tested, known }));
