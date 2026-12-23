import assert from 'node:assert/strict';
import test from 'node:test';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { examine, guardsFor, assess, admits } from '../../../../../src/gsa/goal-conditions.mjs';
import result from './an708.mjs';
test('AN698–701 a successful held intervention refutes even a perfect training separator', () => {
  const example = (method, at, pass, ...facts) => ({
    method,
    at,
    pass,
    facts,
    menu: 'buttons',
    role: 'point',
  });
  const row = {
    fold: 7,
    examples: [
      example('reference', -1, true, 'touch'),
      example('replace', 0, false),
      example('swap', 0, true),
    ],
  };
  const t = examine(row);
  assert.deepEqual(t.refuted, ['touch']);
  assert.deepEqual(t.kept, []);
  assert.equal(t.certified, false);
  assert.ok(!examine({ fold: 7, examples: row.examples.slice(0, 1) }).certified);
});
test('AN701 no surviving property excludes any observed success of its own intervention family', () => {
  const rows = [0, 1, 2].flatMap((i) => unpack('AN698-' + i));
  const { totals, library } = read('AN701.json');
  assert.equal(totals.programs, 56);
  assert.equal(totals.refuted, 11);
  for (const [i, g] of rows.entries()) {
    assert.equal(g.split, 'development');
    const gate = library[i];
    assert.deepEqual(examine(g), gate);
    assert.ok(g.examples.filter((t) => t.pass).every((t) => admits(gate.kept, t)));
    if (gate.certified)
      for (const methods of [['replace'], ['pair', 'swap']]) {
        assert.ok(g.examples.some((t) => methods.includes(t.method) && !t.pass && !admits(gate.kept, t)));
      }
  }
});
test('AN702–704 target family cannot vote, duplicate lessons have no extra weight', () => {
  const t = { fold: 0, role: 'turn', menu: 'axes', kept: ['bind/true'], certified: true };
  const p = { role: 'turn', menu: 'axes', facts: ['bind/true'] };
  assert.deepEqual(guardsFor([t], 0), []);
  assert.deepEqual(guardsFor([t], 1, [0]), []);
  assert.deepEqual(assess(p, [t, t]), assess(p, [t]));
  assert.equal(assess({ ...p, facts: [] }, [t]).score, 0);
  assert.ok(assess({ ...p, facts: [] }, [t], 'unfiltered').score > 0);
});
test('AN705–706 native reference and extra budget stay separate', () => {
  for (const r of result.series) {
    assert.equal(r.short.games, 137);
    assert.equal(r.short.active, 24);
    assert.equal(r.short.stats.transfer.won.length, 22);
    assert.deepEqual(r.short.stats.transfer.lost, []);
    assert.equal(r.classification.suspected.total, 449);
    assert.equal(r.classification.suspected.accepted, 83);
    assert.equal(r.extended.games, 19);
    assert.deepEqual([...r.extended.stats.transfer.won].sort(), ['GMAP', 'SMLP']);
    assert.deepEqual(r.extended.stats.local.won, ['SMLP']);
  }
});
test('AN707–708 transfer at fixed priority does not establish necessity for every winning route', () => {
  assert.deepEqual(result.replicated, [{ budget: 'extended', code: 'GMAP', source: 15 }]);
  assert.deepEqual(result.qualifiedOnly, []);
  const [s] = result.sensitivity;
  assert.equal(s.distinctStarts, 1);
  assert.equal(s.transfer, 24);
  assert.equal(s.local, 5);
  assert.equal(s.without, 11);
  assert.ok(s.isolation.only.pass && !s.isolation.withoutConditions.pass);
  for (const suffix of ['', '-alt']) {
    const examples = read('AN708-sub' + suffix + '.json').find((t) => t.code === s.code).witness;
    assert.equal(Math.min(...examples.map((t) => t.length)), 5);
    assert.ok(examples.some((t) => !t.from.includes(s.source)));
  }
});
