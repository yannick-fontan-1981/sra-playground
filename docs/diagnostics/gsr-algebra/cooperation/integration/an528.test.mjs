import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { guard } from '../../../../../src/gsa/continuation-guard.mjs';
import { MotionJournal, LocalMotion, distinguish } from '../../../../../src/gsa/motion-journal.mjs';
import { diagnose, verdict } from '../../../../../src/gsa/motion-repair.mjs';
import { WorldRevision } from '../../../../../src/gsa/world-feedback.mjs';
const moving = { u: [2, 0], v: [0, 0] },
  still = { u: [0, 0], v: [0, 0] };
test('AN517: first contradiction reproduces the measured history, missing is distinct from rest', () => {
  const old = read('AN516-divergence.json').records;
  const now = unpack('AN517');
  assert.equal(now.length, 79);
  now.forEach((h, i) =>
    assert.deepEqual(
      h.map((t) => t.label),
      old[i].history,
    ),
  );
  assert.equal(verdict([1, 0], null), 'lost');
  assert.equal(verdict([1, 0], [0, 0]), 'stalled');
  const one = [
    [0, 0, 0],
    [0, 1, 0],
    [0, 0, 0],
  ];
  assert.equal(diagnose(one, one, 'absent', 'unknown').actual, null);
});
test('AN518-522: no calibration lookup as a test and no target family in the guard', () => {
  const { models, trials } = read('AN522.json');
  const sources = unpack('AN517');
  const excluded = new Set(sources.map((t) => t[0].ref));
  assert.equal(new Set(trials.map((t) => t.ref)).size, trials.length);
  assert.ok(trials.every((t) => !excluded.has(t.ref)));
  for (const [t] of sources) {
    const fit = models.find((m) => m.exclude === t.fold) ?? models[0];
    assert.ok(!fit.folds.includes(t.fold));
  }
  assert.throws(() => guard(models[0], { actual: [0, 0] }), /invalid conditions/);
});
test('AN523: journal invalidates only the contradicted proof, with replay', () => {
  const mem = new MotionJournal();
  mem.put('a', moving, 'base');
  mem.put('b', moving, 'elsewhere');
  const before = mem.proof.log.length;
  mem.put('a', still, 'observation');
  assert.equal(mem.proof.explain('c0').valid, false);
  assert.equal(mem.proof.version(before).explain('c0').valid, true);
  assert.deepEqual(mem.get('a'), still);
  assert.deepEqual(mem.get('b'), moving);
});
test('AN524: local exception generalizes once and is retired when its scope fails', () => {
  const law = new LocalMotion();
  law.add('r', 'start', { edge: false }, moving, moving);
  law.add('r', 'wall', { edge: true }, moving, still);
  assert.equal(law.predict('r', 'elsewhere', { edge: true }, moving).source, 'condition');
  assert.equal(law.predict('r', 'other', { edge: false }, moving).source, 'translation');
  law.add('r', 'door', { edge: true }, moving, moving);
  assert.equal(law.predict('r', 'elsewhere', { edge: true }, moving).source, 'translation');
  assert.deepEqual(law.predict('r', 'wall', { edge: true }, moving).value, still);
  assert.equal(distinguish({ edge: true }, [{ edge: true }]), null);
  assert.equal(
    distinguish({ a: true, b: true }, [
      { a: true, b: false },
      { a: false, b: true },
    ]).length,
    2,
  );
});
test('AN525: an ambiguous outcome at the same input cannot prove a dead end', () => {
  const slot = {
    rows: [
      { changed: 1, differential: 2 },
      { changed: 1, differential: 2 },
    ],
  };
  const model = new WorldRevision([{ id: 1 }, { id: 2 }], { slots: [slot, slot] }, null);
  const frame = [
    [0, 0],
    [0, 0],
  ];
  model.begin({ path: [0, 0] }, 'S');
  model.history.push(0);
  model.remember('S', 0, 'S', false);
  assert.equal(model.decide(frame, [1, 2], 'S', 7).i, 1);
  model.remember('S', 0, 'T', false);
  assert.equal(model.decide(frame, [1, 2], 'S', 7).i, 0);
  model.begin({ path: [1] }, 'S');
  assert.equal(model.decide(frame, [1, 2], 'S', 8).i, 1);
});
test('AN526: prior public response is the next input across the entire native episode', () => {
  const data = [0, 1, 2].flatMap((j) => unpack('AN526-' + j));
  assert.equal(new Set(data.map((g) => g.code)).size, 137);
  for (const { branches } of data)
    for (const branch of Object.values(branches))
      for (const r of branch.runs) {
        assert.ok(r.events.length <= 8);
        for (let i = 1; i < r.events.length; i++) assert.equal(r.events[i].state, r.events[i - 1].after);
        if (r.pass) assert.ok(r.events.at(-1).status[1] > 0);
      }
});
test('AN527-528: ablations pair starts, changes of decision use legal replacements', () => {
  const a = read('AN527.json'),
    b = read('AN528.json');
  assert.equal(a.rows.length, 137);
  assert.deepEqual(a.total.revision.wins, b.total.revision.wins);
  for (const g of a.rows)
    for (const v of Object.values(g.paths)) {
      assert.equal(v.paths.length, 3);
      v.paths.forEach((p, i) => assert.equal(p.split('/')[0], g.paths.position.paths[i].split('/')[0]));
    }
  for (const r of read('AN528-swaps.json').checks) {
    assert.ok(r.control.pass);
    for (const t of r.steps.filter((t) => t.revision))
      assert.ok(
        t.alternatives.some(
          (o) => JSON.stringify(o.c) === JSON.stringify(t.counterfactual) && o.pass === t.alternativePass,
        ),
      );
  }
});

test('AN527: exact scene control never applies inferred conditions across scenes', () => {
  const data = [0, 1, 2].flatMap((j) => unpack('AN527-recall-' + j));
  assert.equal(new Set(data.map((g) => g.code)).size, 137);
  const motions = data.flatMap((g) =>
    g.branches.recall.runs.flatMap((r) => r.events.map((e) => e.motion).filter(Boolean)),
  );
  assert.ok(motions.some((m) => m.source === 'observed'));
  assert.ok(motions.every((m) => m.source === 'translation' || m.source === 'observed'));
});
