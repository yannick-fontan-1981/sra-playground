import assert from 'node:assert/strict';
import test from 'node:test';
import { read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { Revision, teacherFor } from '../../../../../src/gsa/revise-search.mjs';
import { testConcept, grammar, inducePreference } from '../../../../../src/gsa/concept-invention.mjs';
import { partition, question } from '../../../../../src/gsa/partition-repairs.mjs';
import { measure } from '../../../../../src/gsa/concept-measures.mjs';
test('AN728 Public observations survive palette renaming and do not identify the game', () => {
  const point = { id: 6, data: { x: 14, y: 10 } };
  const grid = '0'.repeat(654) + '1' + '0'.repeat(3441);
  const a = measure(grid, [])(point);
  assert.deepEqual(a, measure(grid.replaceAll('0', '2').replaceAll('1', '3'), [])(point));
  assert.equal(a.area, 1);
  assert.equal(testConcept({ left: 'travel', right: 3 }, a), null);
});
test('AN729 No cross-unit comparisons or support from the target family', () => {
  const t = grammar([
    { area: 1, dy: 1, dx: 1 },
    { area: 8, dy: 7, dx: 3 },
  ]);
  assert.ok(!t.some((x) => x.left === 'area' && x.right === 'dy'));
  assert.ok(t.some((x) => x.left === 'dy' && x.right === 'dx'));
  assert.deepEqual(inducePreference([{ a: { dx: 0 }, b: { dx: 1 }, fold: 3 }]), []);
  const { curve, library } = read('AN729.json');
  assert.equal(curve[0], read('AN726.json').both.minErrors);
  for (const [f, r] of Object.entries(library))
    for (const t of [...r.axis, ...r.pointer]) assert.ok(!t.sources.includes(Number(f)));
});
test('AN730 Novel equality types are queried before exhausting a failed binding class', () => {
  assert.equal(partition(['a', 'b', 'a']), partition(['x', 'z', 'x']));
  assert.notEqual(partition(['a', 'b', 'a']), partition(['x', 'x', 'z']));
  const ps = ['p', 'q', 'r'].map((role) => ({ role, effect: role }));
  const memory = new Map(),
    it = question([...ps.slice(0, 2), { role: 'z', effect: 'credit' }], ps, ['effect/1', 'effect/2'], memory);
  const a = it.next().value,
    b = it.next({ pass: false }).value;
  assert.notEqual(a.key, b.key);
  assert.equal(memory.size, 0);
  assert.ok(it.next({ interrupted: true }).done);
  assert.equal(memory.size, 0);
});
test('AN731 No training bonus before confirmation, retract on contradiction', () => {
  const r = new Revision();
  r.observe({ area: 1 }, 0);
  const split = r.observe({ area: 4 }, 1);
  assert.equal(split.created.left, 'area');
  assert.equal(r.predict({ area: 1 }).bonus, 0);
  r.observe({ area: 1 }, 0);
  assert.ok(r.predict({ area: 1 }).bonus < 0);
  const contrary = r.observe({ area: 1 }, 1);
  assert.ok(contrary.rejected);
  assert.equal(r.active, null);
});
test('AN732 Paired native coverage, charged actions, replay checks, family isolation', () => {
  const a = read('AN732.json'),
    library = read('AN729.json').library;
  for (const [i, tag] of ['-', '-alt-'].entries()) {
    const rows = [0, 1, 2].flatMap((n) => unpack('AN731' + tag + n));
    assert.equal(new Set(rows.map((r) => r.code)).size, 138);
    assert.equal(rows.filter((t) => t.split === 'additional').length, 1);
    for (const r of rows)
      for (const k of a.modes) {
        const m = r.arms[k],
          t = teacherFor(library, r.fold);
        assert.ok([...t.axis, ...t.pointer].every((c) => !c.sources.includes(r.fold)));
        assert.equal(
          m.calls,
          m.checks.reduce((s, x) => s + x.charged, 0),
        );
        assert.ok(m.calls <= 24 && m.checks.every((c) => c.path.length <= 8));
        assert.equal(
          m.pass,
          m.checks.some((t) => t.pass),
        );
        assert.equal(m.pass, a.results[i].summary[k].wins.includes(r.code));
      }
    const controls = read(i ? 'AN732-controls-alt.json' : 'AN732-controls.json');
    for (const r of rows.filter((t) => new Set(a.modes.map((k) => t.arms[k].pass)).size > 1)) {
      const c = controls.find((t) => t.code === r.code);
      for (const k of a.modes) assert.equal(c.results[k].full.pass, r.arms[k].pass);
    }
  }
});
