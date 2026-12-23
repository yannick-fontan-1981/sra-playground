import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { challenge, difference, response } from '../../../../../src/gsa/causal-sensor.mjs';
import { contrastOf, forced, agrees, nominate } from '../../../../../src/gsa/cold-analogy.mjs';
import { repairFailure, naturalRoute } from '../../../../../src/gsa/contrast-repair.mjs';
const cat = (n) => [0, 1, 2].flatMap((i) => unpack('AN' + n + '-' + i));
test('AN613 signed contrast and abstention on a tie, missing frame or incompatible dimensions', () => {
  const a = { n: 3, bits: [1, 0, 1] },
    b = { n: 0, bits: [0, 0, 0] };
  const d = difference(a, b);
  assert.equal(challenge(d, d).verdict, 'supported');
  assert.equal(challenge(d, difference(b, a)).verdict, 'opposed');
  assert.equal(challenge(d, difference(a, a)).verdict, 'inconclusive');
  assert.equal(challenge(d, null).verdict, 'missing');
  assert.equal(response([[0]], [[0, 1]]), null);
  assert.equal(agrees(a, b), false);
});
test('AN614 measured source contrasts are nonempty and precede the last action', () => {
  const sources = cat(614);
  assert.equal(sources.length, 8);
  for (const s of sources) {
    assert.equal(s.split, 'development');
    for (const p of s.pairs) {
      assert.ok(p.delta.some(Boolean));
      assert.deepEqual(p.delta, difference(p.expected[p.j], p.contrast));
      assert.ok(p.seq[p.j] !== p.other && p.j < p.seq.length - 1);
    }
  }
});
test('AN615 no source-family or reserve shortcut, even with a direct binding', () => {
  const s = cat(614)[0],
    frame = [
      [0, 0],
      [0, 1],
    ],
    commands = s.commands.map((id) => ({ id }));
  assert.ok(nominate([s], -1, frame, commands));
  assert.equal(nominate([s], s.fold, frame, commands), null);
  assert.equal(nominate([{ ...s, split: 'confirmation' }], -1, frame, commands), null);
});
test('AN616 no comparison between mismatched states or commands', () => {
  const p = { seq: [1, 2], j: 0, other: 0, delta: [1] };
  const a = { events: [{ state: 'a', i: 1 }] };
  for (const e of [
    { state: 'a', i: 1 },
    { state: 'b', i: 0 },
  ])
    assert.equal(contrastOf(p, [a, { events: [e] }]).verdict, 'missing');
  assert.deepEqual(forced(p, 2, 'checked', 'opposed'), []);
  assert.deepEqual(forced(p, 2, 'checked', 'supported'), p.seq);
});
test('AN617–621 matched interventions and no clock resets beyond the three attempts', () => {
  const audit = cat(621);
  for (const g of cat(620)) {
    assert.deepEqual(contrastOf(g.plan, g.branches.local), g.prediction);
    if (g.plan) {
      const fork = audit.find((t) => t.code === g.code);
      assert.equal(fork.seal, g.seal);
      assert.deepEqual(fork.a.events.slice(0, g.plan.j), fork.b.events.slice(0, g.plan.j));
    }
    for (const [arm, runs] of Object.entries(g.branches)) {
      assert.ok(runs.length <= 3 && runs.every((r) => r.events.length <= 8));
      if (arm !== 'solo') assert.deepEqual(runs.slice(0, 2), g.branches.local.slice(0, 2));
    }
  }
});
test('AN622 failure repair is invariant to command renaming and requires a real interruption', () => {
  const make = (i, j, status) => [
    {
      pass: false,
      events: [
        { i, effect: { n: 1 } },
        { i, effect: null, status: [1, 0, status] },
      ],
    },
    { pass: false, events: [{ i: j, effect: { n: 2 } }] },
  ];
  assert.deepEqual(repairFailure(make(7, 9, 'GAME_OVER')), [7, 9, 7]);
  assert.deepEqual(repairFailure(make(3, 2, 'NOT_FINISHED')), []);
  assert.deepEqual(repairFailure(make(2, 2, 'GAME_OVER')), []);
  assert.deepEqual(naturalRoute(null, { verdict: 'unbound' }, [1, 2, 1], 'guarded', []), [1, 2, 1]);
});
test('AN623 target data charged and guards independent of sequence labels', () => {
  const reference = cat(620),
    a = cat(622),
    b = cat(623);
  for (const [j, g] of a.entries()) assert.deepEqual(g.branches.local, reference[j].branches.solo);
  for (const set of [a, b]) {
    assert.equal(new Set(set.map((g) => g.code)).size, 137);
    for (const g of set) {
      if (g.plan) assert.notEqual(g.fold, g.plan.fold);
      const tests = g.branches.local.slice(0, 2);
      assert.deepEqual(g.repair, repairFailure(tests));
      for (const rs of Object.values(g.branches)) assert.deepEqual(rs.slice(0, 2), tests);
      if (!g.repair.length) assert.deepEqual(g.branches.repair, g.branches.local);
    }
  }
});
test('AN624 every credited cold-start solution has an independent replay', () => {
  const checks = read('AN624-replay.json'),
    report = read('AN624.json');
  for (const r of report.reports)
    for (const [arm, s] of Object.entries(r.result)) {
      const replay = checks.filter((c) => c.series === r.series && c.arms.includes(arm) && c.completed > 0);
      assert.deepEqual(
        replay.map((c) => c.code),
        s.codes,
      );
    }
  const changes = read('AN624-repair.json');
  assert.ok(changes.length);
  for (const r of changes) assert.ok(r.tests.every((t) => !t.shorter && t.controls.every((e) => !e.pass)));
});
