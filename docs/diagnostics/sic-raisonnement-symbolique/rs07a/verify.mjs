import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const old = read(new URL('../rs05h/spatial.json', import.meta.url));
const command = (r) => (r.data ? [r.action, r.data.x, r.data.y] : r.action);
const verifyQuestion = (ref, q) => {
  assert.equal(q.source, ref);
  assert.equal(q.status, 'possible');
  assert.ok([...expectedCoherences(ref, q.evidence)].some((x) => JSON.stringify(x) === JSON.stringify(q)));
  for (const [i] of q.evidence.entries()) {
    const facts = q.evidence.filter((_, j) => i !== j);
    assert.ok(![...expectedCoherences(ref, facts)].some((x) => x.id === q.id));
  }
};

const [root] = process.argv.slice(2);
for (const mode of ['full', 'mirror', 'contrast']) {
  const first = read(join(root, mode + '.json'));
  const file = join(root, 'corrected', mode + '.json');
  const ok = read(file);
  const rows = ok.rows.filter((r) => r.level === 2);
  const prior = first.rows.filter((r) => r.level === 2);
  const checks = new Map(
    readFileSync(file + '.checks', 'utf8')
      .trim()
      .split(/\r?\n/)
      .map((line) => {
        const c = JSON.parse(line);
        return [c.at, c];
      }),
  );
  assert.deepEqual(first.counts, [73, 150]);
  assert.equal(first.credit, 1);
  assert.ok(!prior.some((r) => r.pressure));
  assert.deepEqual(first.rows.slice(0, 73).map(command), ok.rows.slice(0, 73).map(command));
  assert.equal(ok.credit, 2);
  assert.deepEqual(ok.counts, old[mode].counts.slice(0, 2));
  assert.deepEqual(rows.map(command), old[mode].commands);
  const seen = new Set();
  let start;
  for (const row of rows) {
    if (row.index !== 0 || !row.pressure) continue;
    const before = checks.get(row.ref)?.prior;
    if (!before) continue;
    assert.equal(row.dependencies.length, 2);
    for (const q of row.dependencies) {
      verifyQuestion(row.ref, q);
      assert.equal(q.id, 'C08');
    }
    for (const { question: q, operation } of row.releases) {
      verifyQuestion(row.ref, q);
      assert.equal(q.id, 'C25');
      assert.equal(before.gate, 'open');
      assert.ok(operation);
      const contact = row.dependencies.findIndex(
        (d) => d.probe[1] === q.probe[1] && d.forecasts[0][1] === q.forecasts[0][1],
      );
      assert.ok(before.active.includes(contact));
      seen.add(q.probe[1]);
    }
    if (!start && row.releases.length) start = row;
  }
  assert.ok(start);
  assert.equal(rows.indexOf(start), 46);
  assert.equal(checks.get(rows[0].ref).prior.active.length, 0);
  assert.equal(checks.get(rows[11].ref).measured.gate, 'closed');
  assert.equal(checks.get(rows[45].ref).measured.gate, 'open');
  const actual = [...checks.values()].filter((c) => c.measured.release);
  if (mode === 'contrast') {
    assert.equal(actual.length, 1);
    const { prior, measured: m } = actual[0];
    const r = rows
      .find((r) => r.ref === m.release.source)
      ?.releases.find((r) => r.operation === m.release.operation);
    assert.ok(r);
    assert.deepEqual(m.release.forecast, r.question.forecasts[0]);
    assert.equal(prior.gate, 'open');
    assert.equal(m.gate, 'closed');
    assert.equal(m.active.length, 1);
    assert.equal(rows[61].action, 'undo');
  } else {
    assert.equal(actual.length, 0);
    assert.equal(start.information.value.decision, 'common');
    assert.equal(start.information.probeSteps, 15);
    assert.equal(start.information.exitSteps, 15);
  }
  console.log(
    JSON.stringify({
      mode,
      firstOnly: first.counts,
      counts: ok.counts,
      firstDifference:
        1 + rows.findIndex((r, i) => JSON.stringify(command(r)) !== JSON.stringify(command(prior[i]))),
      controlPairs: rows[0].dependencies.length,
      releaseAfter: rows.indexOf(start),
      distinctReleasable: seen.size,
      outcome: actual[0]?.measured.release.forecast[0] ?? null,
      decision: start.information?.value.decision ?? 'contrast',
    }),
  );
}
