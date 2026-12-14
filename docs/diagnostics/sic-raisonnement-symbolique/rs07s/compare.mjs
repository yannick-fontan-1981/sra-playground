import assert from 'node:assert/strict';
import { phaseContinuation } from '../../../../src/sic/phase-continuation.ts';
// Same contiguous prefix and same amount of confirmation as the exposure reader.
const confirmation = 9;
function direct(samples) {
  for (let d = 2; d + confirmation <= samples.length; d++) {
    if (
      samples[d] === samples[0] &&
      samples.slice(0, d).some((v) => v !== samples[0]) &&
      samples.every((v, i) => i < d || samples[i - d] === v)
    )
      return d;
  }
  return 0;
}
let directErrors = 0,
  contextErrors = 0,
  conflicts = [];
let checked = 0,
  same = 0,
  abstain = 0,
  other = 0,
  example;
for (let length = 2; length <= 12; length++)
  for (let id = 1; id < 2 ** length - 1; id++) {
    const cycle = id.toString(2).padStart(length, '0');
    const sample = Array.from({ length: length + confirmation }, (_, i) => cycle[i % length]);
    const period = direct(sample);
    assert.ok(period);
    const f = phaseContinuation('prefix', sample);
    checked++;
    const indices = Array.from({ length: 3 * length }, (_, i) => i + 1);
    const actual = (i) => cycle[(sample.length - 1 + i) % length];
    const directWrong = indices.some((i) => sample[(sample.length - 1 + i) % period] !== actual(i));
    const contextWrong =
      f &&
      indices.some(
        (i) =>
          f.values[i < f.start ? i : f.start + ((i - f.start) % (f.values.length - f.start))] !== actual(i),
      );
    if (directWrong) directErrors++;
    if (contextWrong) contextErrors++;

    if (!f) {
      abstain++;
      example ??= { cycle, history: sample.join(''), period };
    } else if (
      f.start === 0 &&
      period === f.values.length &&
      f.values.every((v, i) => v === sample[(sample.length - 1 + i) % period])
    )
      same++;
    else {
      other++;
      conflicts.push({
        cycle,
        period,
        context: f.values.join(''),
        start: f.start,
        directWrong,
        contextWrong,
      });
    }
  }
assert.deepEqual([checked, same, abstain, other, directErrors, contextErrors], [8166, 7938, 222, 6, 2, 8]);
console.log(
  JSON.stringify({ checked, same, abstain, other, example, directErrors, contextErrors, conflicts }, null, 2),
);
