import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recurrentIntervals } from '../../../../src/sic/composed-questions.ts';
const run = JSON.parse(readFileSync(process.argv[2]));
assert.equal(run.code, 'SMLP');
const results = [];
for (const e of run.experiment.composed.filter((e) => e.timing)) {
  const step = Number(e.source.split(':revision:')[1].split(':')[0]);
  const { paths, pitch } = e.timing;
  for (const [id, [path, times]] of paths) {
    const track = new Map([[id, [path, times]]]);
    const { openings } = recurrentIntervals(e.after, track, pitch, e.receiver);
    const first = openings[0];
    assert.ok(first);
    const { index, dt } = first;
    const prefix = new Map([[id, [path.slice(0, index + 1), times.slice(0, index + 1)]]]);
    assert.deepEqual(recurrentIntervals(e.after, prefix, pitch, e.receiver).openings[0], first);
    const mode = (i) => {
      const counts = new Map();
      for (let j = 1; j <= i; j++) {
        const d = times[j] - times[j - 1];
        counts.set(d, (counts.get(d) ?? 0) + 1);
      }
      return [...counts].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0];
    };
    const final = path.length - 2;
    assert.deepEqual(path.at(-1), e.receiver);
    const missed = [];
    for (let j = 1; j <= final; j++)
      assert.equal(Math.abs(path[j][0] - path[j - 1][0]) + Math.abs(path[j][1] - path[j - 1][1]), pitch);
    for (let j = index + 1; j <= final; j++) {
      const elapsed = times[j] - times[j - 1];
      const direct = mode(j - 1);
      const common = recurrentIntervals(
        e.after,
        new Map([[id, [path.slice(0, j), times.slice(0, j)]]]),
        pitch,
        e.receiver,
      ).baseline;
      assert.equal(common, direct);
      assert.equal(common, dt);
      if (elapsed !== dt) missed.push({ j, elapsed, from: path[j - 1] });
    }
    results.push({
      step,
      id,
      index,
      dt,
      next: times[index + 1] - times[index],
      visibleSteps: final - index,
      missed,
      drift: times[final] - times[index] - (final - index) * dt,
    });
  }
}
assert.equal(results.length, 10);
assert.ok(results.every((r) => r.next === r.dt));
assert.equal(
  results.reduce((s, r) => s + r.visibleSteps, 0),
  187,
);
assert.deepEqual(
  results.filter((r) => r.drift).map((r) => [r.step, r.drift]),
  [
    [45, 6],
    [51, 3],
  ],
);
console.log(JSON.stringify(results, null, 2));
