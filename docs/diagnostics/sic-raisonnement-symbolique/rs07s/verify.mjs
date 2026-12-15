import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { phaseContinuation } from '../../../../src/sic/phase-continuation.ts';
import { exposureMask } from '../../../../src/sic/lit-route-timing.ts';
const archive = JSON.parse(gunzipSync(readFileSync(process.argv[2])));
assert.equal(archive.sourceSha, '195f23c161021d9e74001a7eefbc99e63adbf5ea');
const results = [];
let history = [];
for (const [index, e] of archive.examples.entries()) {
  const f = e.choice.facts,
    c = f.timing;
  if (!c) continue;
  const scene = f.scene,
    view = { ...scene, guardInk: scene.guards.ink };
  const mask = (frame) => exposureMask(frame, view, 4);
  const prior = archive.examples[index - 1];
  if (!c.period) history = c.samples.slice();
  else if (!prior.choice.facts.timing?.period)
    history = [...prior.choice.facts.timing.samples, ...prior.publicAfter.frames.slice(1, -1).map(mask)];
  assert.equal(history.length, c.elapsed + 1);
  assert.equal(history.at(-1), mask(e.publicBefore.frame));
  const plan = phaseContinuation(e.choice.capturedAt.observationRef, history);
  const next = e.publicAfter.frames.slice(1, 1 + (c.period ? f.transitFrames : c.waitTicks)).map(mask);
  const row = { step: e.sequence, level: e.level, period: c.period, frames: next.length };
  if (plan) {
    const { depth, start, values } = plan;
    const predicted = (i) => values[i < start ? i : start + ((i - start) % (values.length - start))];
    const missed = next.findIndex((s, i) => predicted(i + 1) !== s) + 1;
    Object.assign(row, {
      depth,
      start,
      cycle: values.length - start,
      missed,
      witnesses: plan.witnesses.length,
      question: !!plan.question,
    });
    if (c.period) {
      assert.equal(start, 0);
      assert.equal(values.length, c.period);
      assert.ok(values.every((s, i) => s === c.samples[(c.elapsed + i) % c.period]));
      assert.equal(missed, 0);
    }
  }
  results.push(row);
  history.push(...next);
}
assert.equal(results.length, 65);
assert.equal(results.filter((r) => r.period).length, 14);
assert.equal(results.filter((r) => r.depth).length, 14);
assert.ok(results.every((r) => !r.question));
assert.equal(
  results.filter((r) => r.period).reduce((s, r) => s + r.frames, 0),
  544,
);
console.log(JSON.stringify(results, null, 2));
