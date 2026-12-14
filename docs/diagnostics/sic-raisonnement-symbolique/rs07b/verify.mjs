import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
const verifyQuestion = (ref, q) => {
  assert.equal(q.source, ref);
  assert.equal(q.status, 'possible');
  assert.ok([...expectedCoherences(ref, q.evidence)].some((x) => JSON.stringify(x) === JSON.stringify(q)));
  for (const [i] of q.evidence.entries()) {
    const facts = q.evidence.filter((_, j) => i !== j);
    assert.ok(![...expectedCoherences(ref, facts)].some((x) => x.id === q.id));
  }
};

const read = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const [file, old] = process.argv.slice(2);
const all = read(file);
if (old) {
  const previous = read(old);
  assert.equal(previous.length, all.length);
  for (const [i, row] of previous.entries())
    for (const k of Object.keys(row)) assert.deepEqual(all[i][k], row[k], k);
}
for (const n of [14, 6]) {
  const sample = all.filter((r) => r.gateClosedAt === n);
  const first = sample[0],
    open = sample[n - 2],
    closed = sample[n - 1];
  assert.equal(first.sequence, 1);
  assert.equal(first.questions.dependencies.length, 1);
  assert.equal(first.gate, undefined);
  const predicted = first.questions.dependencies[0];
  assert.equal(predicted.probe[1], open.gate.mark);
  assert.equal(predicted.forecasts[0][1], open.gate.cell);
  for (const [index, r] of sample.entries()) {
    if (!r.questions) continue;
    for (const q of [...r.questions.dependencies, ...r.questions.releases.map((x) => x.question)])
      verifyQuestion(r.ref, q);
    if (r.press) {
      const prior = sample[index - 1];
      assert.equal(r.press.before, prior.ref);
      assert.equal(r.press.after, r.ref);
      assert.deepEqual(
        r.press.forecast,
        prior.questions.dependencies.find((q) => q.probe[1] === r.press.mark).forecasts[0],
      );
    }
  }
  assert.equal(open.press.forecast[0], 'actifSousAppui');
  assert.equal(closed.gate.closedRef, closed.ref);
  if (n === 14) {
    assert.ok(open.questions.releases.some((t) => t.operation === closed.command));
    assert.equal(closed.probe.operation, closed.command);
    assert.deepEqual(closed.answer.forecast, closed.probe.question.forecasts[0]);
  } else {
    assert.equal(open.questions.releases.length, 0);
    assert.ok(!open.moves.includes(closed.command));
    assert.equal(closed.probe, undefined);
    assert.equal(closed.answer, undefined);
  }
  const again = sample.find((r) => r.recovered && r.press);
  assert.ok(again);
  assert.equal(again.gate.closedRef, closed.ref);
  console.log(
    JSON.stringify({
      gateClosedAt: n,
      priorDependency: first.sequence,
      openAt: open.sequence,
      knownDirections: open.moves.length,
      releases: open.questions.releases.map((t) => t.operation),
      result: closed.answer?.forecast[0] ?? null,
      afterReset: again.sequence,
      recorded: sample.length,
    }),
  );
}
