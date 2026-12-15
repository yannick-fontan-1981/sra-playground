import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const [prior, missing, active, out] = process.argv.slice(2);
const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const list = (f) => readFileSync(f, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const before = list(prior),
  without = list(missing),
  cases = list(active);
const { omitted } = read('input.json'),
  short = read('shortened.json');
assert.deepEqual(
  cases.map((t) => t.code),
  ['LP85', 'DICO'],
);
const summary = [];
for (const g of cases) {
  const r = before.find((t) => t.code === g.code),
    m = without.find((t) => t.code === g.code);
  for (const row of [m, g]) {
    assert.equal(row.reason, 'target_levels_completed');
    assert.equal(row.parallelWorkers, 1);
    assert.equal(row.actions, row.authority);
    assert.equal(row.levels, r.levels);
    assert.deepEqual(
      row.levelStats.map((x) => x.budget),
      r.levelStats.map((x) => x.budget),
    );
    assert.deepEqual(row.series, r.series);
  }
  const lp = g.code === 'LP85';
  assert.equal(m.trace, r.trace);
  assert.deepEqual(
    g.effects,
    r.effects.filter((_, i) => !lp || !omitted.includes(i + 1)),
  );
  assert.equal(g.trace, lp ? short.results.at(-1).hash : r.trace);
  const { decisionsG, checksG } = g.experiment;
  const notes = decisionsG.filter((t) => t.coverage);
  if (lp) {
    assert.equal(decisionsG.length, g.actions);
    assert.deepEqual(
      g.levelStats.map((x) => x.prefixHash),
      short.results.map((t) => t.hash),
    );
    assert.deepEqual(
      g.levelStats.slice(0, -1).map((x) => x.prefixHash),
      r.levelStats.slice(0, -1).map((x) => x.prefixHash),
    );
    assert.deepEqual(
      m.experiment.checksG.map((t) => t.contribution),
      [false],
    );
    assert.deepEqual(
      checksG.map((t) => t.contribution),
      [true, true, true],
    );
    assert.equal(notes[0].ref, decisionsG[107].ref);
    assert.equal(notes[0].coverage.local_controls, 0);
    assert.equal(notes[0].coverage.predicted, false);
    for (const t of notes) {
      assert.equal(t.coverage.success_ref, notes[0].ref);
      assert.equal(t.deferred, 'sic_subset_experiment');
      assert.equal(t.source, notes[0].source);
      assert.equal(t.coverage.current_slots, short.shots.at(-1).slots);
      assert.equal(t.coverage.targets, short.shots.at(-1).targets);
      assert.ok(t.coverage.evidence_refs[0].includes(':epoch:7:'));
    }
  } else assert.equal(notes.length, 0);
  summary.push({
    code: g.code,
    levels: g.levels,
    before: r.actions,
    withoutReceipt: m.actions,
    after: g.actions,
    trace: g.trace,
    series: g.series,
    levelsByAction: g.levelStats.map((t) => t.actions),
    decisions: JSON.parse(JSON.stringify(notes).replaceAll(/sra-v6-[a-f0-9-]+:epoch:/g, 'run:epoch:')),
  });
}
console.log(summary.map((t) => [t.code, t.before, t.withoutReceipt, t.after, t.decisions.length]));
if (out) writeFileSync(out, JSON.stringify(summary, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(summary, read('results.json'));
